// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title OpportunityNFT
 * @dev Soulbound Token (SBT) representing a student's funded credential in UpLift-Protocol.
 * Inherits ERC721URIStorage for metadata and Ownable for access control.
 */
contract OpportunityNFT is ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;

    error SoulboundTokenNonTransferable();

    /**
     * @dev Initialize with protocol name and symbol.
     * @param initialOwner The address of the SkillBridgeDAO contract.
     */
    constructor(address initialOwner) 
        ERC721("UpLift Opportunity", "ULO") 
        Ownable(initialOwner) 
    {}

    /**
     * @dev Mints a new Soulbound Token to a funded student.
     * @param to The student's wallet address.
     * @param uri IPFS link to the proposal metadata.
     */
    function safeMint(address to, string memory uri) public onlyOwner {
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
    }

    /**
     * @dev Overrides the OZ 5.0 internal update function to enforce Soulbound logic.
     * Tokens can be minted (from == 0) or burned (to == 0), but not transferred.
     */
    function _update(address to, uint256 tokenId, address auth) 
        internal 
        override 
        returns (address) 
    {
        address from = _ownerOf(tokenId);
        // If it's a transfer (not a mint or burn), revert.
        if (from != address(0) && to != address(0)) {
            revert SoulboundTokenNonTransferable();
        }
        return super._update(to, tokenId, auth);
    }
}
