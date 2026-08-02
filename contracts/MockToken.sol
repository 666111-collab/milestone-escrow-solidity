// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MockToken is ERC20 {
    constructor(address recipient, uint256 initialSupply) ERC20("Portfolio USD", "pUSD") {
        _mint(recipient, initialSupply);
    }
}
