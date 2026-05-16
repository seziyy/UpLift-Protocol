// SPDX-License-Identifier: MIT
pragma oracle-solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title OpportunityNFT
 * @dev Soulbound Token (SBT) representing ethical education funding eligibility and history.
 * Tokens are non-transferable and can only be managed by the SkillBridge DAO.
 */
contract OpportunityNFT is ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;

    error SoulboundTokenNonTransferable();

    constructor(address initialOwner) 
        ERC721("SkillBridge Opportunity", "SBO") 
        Ownable(initialOwner) 
    {}

    /**
     * @dev Mints a new soulbound token to a student.
     * @param to The student address.
     * @param uri The metadata URI containing student credentials and risk score.
     */
    function safeMint(address to, string memory uri) public onlyOwner {
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
    }

    /**
     * @dev Overridden to prevent transfers, making the token Soulbound.
     */
    function _update(address to, uint256 tokenId, address auth) internal override returns (address) {
        address from = _ownerOf(tokenId);
        if (from != address(0) && to != address(0)) {
            revert SoulboundTokenNonTransferable();
        }
        return super._update(to, tokenId, auth);
    }

    // Required overrides for UI/Block explorers to explicitly see non-transferability
    function transferFrom(address from, address to, uint256 tokenId) public override(ERC721, IERC721) {
        revert SoulboundTokenNonTransferable();
    }

    function safeTransferFrom(address from, address to, uint256 tokenId, bytes memory data) public override(ERC721, IERC721) {
        revert SoulboundTokenNonTransferable();
    }
}
