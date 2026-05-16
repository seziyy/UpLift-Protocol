// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title UpLiftNFT
 * @dev Soulbound Token (SBT) representing non-transferable education funding history.
 */
contract UpLiftNFT is ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;

    error SoulboundTokenNonTransferable();

    constructor(address initialOwner) 
        ERC721("UpLift Opportunity", "ULO") 
        Ownable(initialOwner) 
    {}

    function safeMint(address to, string memory uri) public onlyOwner {
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
    }

    /**
     * @dev Overridden to prevent transfers, making the token Soulbound.
     */
    function _update(address to, uint256 tokenId, address auth) 
        internal 
        override 
        returns (address) 
    {
        address from = _ownerOf(tokenId);
        if (from != address(0) && to != address(0)) {
            revert SoulboundTokenNonTransferable();
        }
        return super._update(to, tokenId, auth);
    }
}
