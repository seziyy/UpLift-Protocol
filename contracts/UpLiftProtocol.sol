// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./UpLiftNFT.sol";

/**
 * @title UpLiftProtocol
 * @dev Core funding platform for UpLift-Protocol on Monad.
 */
contract UpLiftProtocol is Ownable, ReentrancyGuard {
    struct StudentProposal {
        uint256 id;
        address student;
        uint256 riskScore;
        uint256 requestedAmount;
        string metadataURI;
        bool isFunded;
    }

    UpLiftNFT public immutable identityNFT;
    uint256 public proposalCount;
    mapping(uint256 => StudentProposal) public proposals;

    event ProposalSubmitted(uint256 indexed proposalId, address indexed student, uint256 riskScore);
    event StudentFunded(uint256 indexed proposalId, address indexed student, uint256 amount);

    constructor(address _nftAddress) Ownable(msg.sender) {
        identityNFT = UpLiftNFT(_nftAddress);
    }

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

    function fundStudent(uint256 _proposalId) external payable onlyOwner nonReentrant {
        StudentProposal storage proposal = proposals[_proposalId];
        
        require(proposal.student != address(0), "Invalid proposal");
        require(!proposal.isFunded, "Already funded");
        require(address(this).balance >= proposal.requestedAmount, "Insufficient treasury balance");

        proposal.isFunded = true;

        (bool success, ) = proposal.student.call{value: proposal.requestedAmount}("");
        require(success, "Transfer failed");

        identityNFT.safeMint(proposal.student, proposal.metadataURI);

        emit StudentFunded(_proposalId, proposal.student, proposal.requestedAmount);
    }

    receive() external payable {}
}
