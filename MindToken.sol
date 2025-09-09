// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/draft-ERC20Permit.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Votes.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract MindToken is ERC20, ERC20Permit, ERC20Votes, Ownable {
    constructor(uint256 initialSupply) 
    ERC20("STEAM Mind Token", "MNDX")
    ERC20Permit("STEAM Mind Token") 
    Ownable() {
        _mint(msg.sender, initialSupply);
    }

    // The functions below are overrides required by Solidity (OZ v4)
    function _afterTokenTransfer(address from, address to, uint256 amount) internal override(ERC20, ERC20Votes) {
        super._afterTokenTransfer(from, to, amount);
    }

    function _mint(address to, uint256 amount) internal override(ERC20, ERC20Votes) {
        super._mint(to, amount);
    }

    function _burn(address account, uint256 amount) internal override(ERC20, ERC20Votes) {
        super._burn(account, amount);
    }

    // Owner-only mint function (if you want minting controlled)
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
}
