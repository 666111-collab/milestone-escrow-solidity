# Milestone Escrow — Solidity Portfolio Sample

[![Solidity tests](https://github.com/666111-collab/milestone-escrow-solidity/actions/workflows/test.yml/badge.svg)](https://github.com/666111-collab/milestone-escrow-solidity/actions/workflows/test.yml)

A compact ERC-20 milestone payment contract demonstrating Solidity state-machine design, access control, safe token transfers, event-driven integration, and automated tests.

This is a self-directed portfolio project. It was not commissioned by a client and is not presented as production-ready financial infrastructure.

## Features

- A client defines a contractor, token, and milestone amount at deployment.
- The client funds the milestone after approving the contract.
- The contractor marks the work as delivered.
- The client approves delivery and releases payment.
- The client may cancel and receive a refund before delivery is marked.
- Custom errors and events make failures and integrations easier to inspect.
- OpenZeppelin `SafeERC20` and `ReentrancyGuard` are used for token safety.

## State machine

```mermaid
stateDiagram-v2
    [*] --> Unfunded
    Unfunded --> Funded: client funds
    Funded --> Delivered: contractor marks delivery
    Delivered --> Released: client approves
    Funded --> Cancelled: client cancels
    Released --> [*]
    Cancelled --> [*]
```

## Install and test

Requirements:

- Node.js
- npm

```bash
npm install
npm test
```

Compile separately:

```bash
npm run compile
```

Run the local deployment script:

```bash
npx hardhat run scripts/deploy.js
```

## Test coverage

The test suite verifies:

- correct ERC-20 funding;
- delivery and release ordering;
- cancellation and refund behavior;
- client/contractor authorization boundaries;
- invalid state-transition rejection.

## Design decisions

- The state is updated before external token transfers.
- Roles and commercial terms are immutable to keep the sample easy to audit.
- Cancellation is allowed only before delivery is marked.
- Arbitration, deadlines, partial payments, upgradeability, and fee logic are intentionally excluded.

## Production limitations

This repository is for testnet/local demonstration only. A production escrow system would need independent security review and additional decisions around arbitration, fee-on-transfer tokens, emergency handling, deadlines, dispute resolution, and legal enforceability.

## Author background

Potato — `tyd666111@gmail.com`

GitHub: https://github.com/666111-collab

Related public projects:

- ROS2/Modern C++ navigation demo: https://github.com/666111-collab/robot_ws
- Cross-platform Python automation: https://github.com/666111-collab/ai-session-logger
