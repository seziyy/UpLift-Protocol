export const SKILLBRIDGE_DAO_ABI = [
  "function submitProposal(uint256 riskScore, uint256 requestedAmount, string metadataURI) external",
  "function proposalCount() view returns (uint256)",
  "function proposals(uint256) view returns (address student, uint256 riskScore, uint256 requestedAmount, string metadataURI, bool isFunded)",
  "function fundStudent(uint256 proposalId) external",
  "event ProposalSubmitted(uint256 indexed proposalId, address indexed student, uint256 riskScore)",
  "event StudentFunded(uint256 indexed proposalId, address indexed student, uint256 amount)"
];
