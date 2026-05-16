// SPDX-License-Identifier: MIT
pragma oracle-solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./OpportunityNFT.sol";

/**
 * @title SkillBridgeDAO
 * @dev Manages ethical education funding proposals and distribution on Monad.
 */
contract SkillBridgeDAO is Ownable, ReentrancyGuard {
    struct StudentProposal {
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
    error TransferFailed();

    constructor(address _nftAddress) Ownable(msg.sender) {
        identityNFT = OpportunityNFT(_nftAddress);
    }

    /**
     * @dev Students submit their funding requests.
     */
    function submitProposal(
        uint256 _riskScore, 
        uint256 _requestedAmount, 
        string calldata _metadataURI
    ) external {
        uint256 proposalId = proposalCount++;
        proposals[proposalId] = StudentProposal({
            student: msg.sender,
            riskScore: _riskScore,
            requestedAmount: _requestedAmount,
            metadataURI: _metadataURI,
            isFunded: false
        });

        emit ProposalSubmitted(proposalId, msg.sender, _riskScore);
    }

    /**
     * @dev DAO Admins fund a student proposal.
     * Automatically mints a Soulbound OpportunityNFT to the student on success.
     */
    function fundStudent(uint256 _proposalId) external onlyOwner nonReentrant {
        StudentProposal storage proposal = proposals[_proposalId];
        
        if (proposal.student == address(0)) revert InvalidProposal();
        if (proposal.isFunded) revert AlreadyFunded();

        proposal.isFunded = true;

        // Transfer native funding (e.g., MONAD tokens)
        (bool success, ) = proposal.student.call{value: proposal.requestedAmount}("");
        if (!success) revert TransferFailed();

        // Mint Soulbound Identity token tracking the funding event
        identityNFT.safeMint(proposal.student, proposal.metadataURI);

        emit StudentFunded(_proposalId, proposal.student, proposal.requestedAmount);
    }

    /**
     * @dev Allow the DAO to be funded with native tokens.
     */
    receive() external payable {}
}
