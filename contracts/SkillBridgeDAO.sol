// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./OpportunityNFT.sol";

/**
 * @title SkillBridgeDAO
 * @dev Core governance and funding platform for UpLift-Protocol on Monad.
 */
contract SkillBridgeDAO is Ownable, ReentrancyGuard {
    struct StudentProposal {
        uint256 id;
        address student;
        uint256 riskScore;
        uint256 requestedAmount;
        string metadataURI;
        bool isFunded;
    }

    OpportunityNFT public immutable identityNFT;
    uint256 public proposalCount;
    mapping(uint256 => StudentProposal) public proposals;

    event ProposalSubmitted(uint256 indexed proposalId, address indexed student, uint256 riskScore);
    event StudentFunded(uint256 indexed proposalId, address indexed student, uint256 amount);

    error AlreadyFunded();
    error InvalidProposal();
    error InsufficientProtocolFunds();
    error TransferFailed();

    constructor(address _nftAddress) Ownable(msg.sender) {
        identityNFT = OpportunityNFT(_nftAddress);
    }

    /**
     * @dev Students submit their funding requests.
     * @param _riskScore Score calculated by the frontend AI logic.
     * @param _requestedAmount Amount in Native Monad tokens (Wei).
     * @param _metadataURI Link to detailed student dossier/proofs.
     */
    function submitProposal(
        uint256 _riskScore, 
        uint256 _requestedAmount, 
        string calldata _metadataURI
    ) external returns (uint256) {
        uint256 proposalId = proposalCount++;
        
        proposals[proposalId] = StudentProposal({
            id: proposalId,
            student: msg.sender,
            riskScore: _riskScore,
            requestedAmount: _requestedAmount,
            metadataURI: _metadataURI,
            isFunded: false
        });

        emit ProposalSubmitted(proposalId, msg.sender, _riskScore);
        return proposalId;
    }

    /**
     * @dev Admin/DAO Reviewers approve and fund a student proposal.
     * Follows the Checks-Effects-Interactions (CEI) pattern.
     */
    function fundStudent(uint256 _proposalId) external payable onlyOwner nonReentrant {
        StudentProposal storage proposal = proposals[_proposalId];
        
        // --- Checks ---
        if (proposal.student == address(0)) revert InvalidProposal();
        if (proposal.isFunded) revert AlreadyFunded();
        if (address(this).balance < proposal.requestedAmount) revert InsufficientProtocolFunds();

        // --- Effects ---
        proposal.isFunded = true;

        // --- Interactions ---
        
        // 1. Transfer Native Monad tokens
        (bool success, ) = proposal.student.call{value: proposal.requestedAmount}("");
        if (!success) revert TransferFailed();

        // 2. Mint Soulbound Identity token as proof of funding/reputation
        identityNFT.safeMint(proposal.student, proposal.metadataURI);

        emit StudentFunded(_proposalId, proposal.student, proposal.requestedAmount);
    }

    /**
     * @dev Allow the protocol treasury to receive funding.
     */
    receive() external payable {}
}
