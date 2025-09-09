// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol"; // v4 path
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

contract MindStaking is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    IERC20 public immutable mind;

    mapping(address => uint256) public stakes;

    event Staked(address indexed user, uint256 amount);
    event Unstaked(address indexed user, uint256 amount);

    constructor(address _mind) Ownable() {
        require(_mind != address(0), "Invalid MIND");
        mind = IERC20(_mind);
    }

    function stake(uint256 amount) external nonReentrant {
        require(amount > 0, "Amount=0");
        stakes[msg.sender] += amount;
        mind.safeTransferFrom(msg.sender, address(this), amount);
        emit Staked(msg.sender, amount);
    }

    function unstake(uint256 amount) external nonReentrant {
        require(amount > 0, "Amount=0");
        uint256 st = stakes[msg.sender];
        require(st >= amount, "Insufficient stake");
        stakes[msg.sender] = st - amount;
        mind.safeTransfer(msg.sender, amount);
        emit Unstaked(msg.sender, amount);
    }

    // Owner can withdraw excess tokens (not staked) if needed
    function rescue(address to, uint256 amount) external onlyOwner {
        mind.safeTransfer(to, amount);
    }
}
