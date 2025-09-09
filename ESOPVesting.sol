// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract ESOPVesting is Ownable() {
    using SafeERC20 for IERC20;

    IERC20 public immutable mind;

    struct Schedule {
        uint64 start;       // vesting start timestamp
        uint64 cliff;       // cliff timestamp
        uint64 duration;    // total vesting duration
        uint256 total;      // total tokens to vest
        uint256 released;   // tokens already released
        bool revocable;
        bool revoked;
    }

    mapping(address => Schedule) public schedules;

    event ScheduleCreated(address indexed beneficiary, uint256 total, uint64 start, uint64 cliff, uint64 duration, bool revocable);
    event TokensReleased(address indexed beneficiary, uint256 amount);
    event Revoked(address indexed beneficiary);

    constructor(address _mind) Ownable() {
        require(_mind != address(0), "Invalid MIND");
        mind = IERC20(_mind);
    }

    function createSchedule(
        address beneficiary,
        uint256 total,
        uint64 start,
        uint64 cliff,
        uint64 duration,
        bool revocable
    ) external onlyOwner {
        require(beneficiary != address(0), "Invalid beneficiary");
        require(schedules[beneficiary].total == 0, "Schedule exists");
        require(duration > 0, "Duration=0");
        require(cliff >= start, "Cliff < start");

        schedules[beneficiary] = Schedule({
            start: start,
            cliff: cliff,
            duration: duration,
            total: total,
            released: 0,
            revocable: revocable,
            revoked: false
        });

        emit ScheduleCreated(beneficiary, total, start, cliff, duration, revocable);
    }

    function releasableAmount(address beneficiary) public view returns (uint256) {
        Schedule memory s = schedules[beneficiary];
        if (s.total == 0 || s.revoked) return 0;
        if (block.timestamp < s.cliff) return 0;
        if (block.timestamp >= s.start + s.duration) return s.total - s.released;

        // linear vesting between cliff and start+duration
        uint256 vested = (s.total * (block.timestamp - s.start)) / s.duration;
        if (vested < s.released) return 0;
        return vested - s.released;
    }

    function release(address beneficiary) external {
        uint256 amount = releasableAmount(beneficiary);
        require(amount > 0, "Nothing to release");
        schedules[beneficiary].released += amount;
        mind.safeTransfer(beneficiary, amount);
        emit TokensReleased(beneficiary, amount);
    }

    function revoke(address beneficiary) external onlyOwner {
        Schedule storage s = schedules[beneficiary];
        require(s.revocable && !s.revoked, "Not revocable");
        s.revoked = true;
        emit Revoked(beneficiary);
    }

    // Owner funds the vesting contract with MIND as needed
    function fund(uint256 amount) external onlyOwner {
        mind.safeTransferFrom(msg.sender, address(this), amount);
    }
}
