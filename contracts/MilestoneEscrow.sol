// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title MilestoneEscrow
/// @notice A deliberately small, testnet-only demonstration of milestone-based ERC-20 payments.
/// @dev This contract does not implement arbitration and is not intended for production custody.
contract MilestoneEscrow is ReentrancyGuard {
    using SafeERC20 for IERC20;

    enum State {
        Unfunded,
        Funded,
        Delivered,
        Released,
        Cancelled
    }

    error Unauthorized();
    error InvalidAddress();
    error InvalidAmount();
    error InvalidState(State expected, State actual);

    IERC20 public immutable token;
    address public immutable client;
    address public immutable contractor;
    uint256 public immutable amount;

    State public state;

    event Funded(address indexed client, uint256 amount);
    event DeliveryMarked(address indexed contractor);
    event PaymentReleased(address indexed contractor, uint256 amount);
    event Cancelled(address indexed client, uint256 refundedAmount);

    modifier onlyClient() {
        if (msg.sender != client) revert Unauthorized();
        _;
    }

    modifier onlyContractor() {
        if (msg.sender != contractor) revert Unauthorized();
        _;
    }

    modifier inState(State expected) {
        if (state != expected) revert InvalidState(expected, state);
        _;
    }

    constructor(IERC20 token_, address client_, address contractor_, uint256 amount_) {
        if (address(token_) == address(0) || client_ == address(0) || contractor_ == address(0)) {
            revert InvalidAddress();
        }
        if (client_ == contractor_) revert InvalidAddress();
        if (amount_ == 0) revert InvalidAmount();

        token = token_;
        client = client_;
        contractor = contractor_;
        amount = amount_;
    }

    /// @notice Funds the milestone. The client must approve this contract first.
    function fund() external onlyClient inState(State.Unfunded) nonReentrant {
        state = State.Funded;
        token.safeTransferFrom(client, address(this), amount);
        emit Funded(client, amount);
    }

    /// @notice Records that the contractor considers the agreed milestone delivered.
    function markDelivered() external onlyContractor inState(State.Funded) {
        state = State.Delivered;
        emit DeliveryMarked(contractor);
    }

    /// @notice Approves the delivered milestone and releases escrowed tokens.
    function approveAndRelease() external onlyClient inState(State.Delivered) nonReentrant {
        state = State.Released;
        token.safeTransfer(contractor, amount);
        emit PaymentReleased(contractor, amount);
    }

    /// @notice Cancels and refunds a funded milestone before delivery is marked.
    function cancel() external onlyClient inState(State.Funded) nonReentrant {
        state = State.Cancelled;
        token.safeTransfer(client, amount);
        emit Cancelled(client, amount);
    }
}
