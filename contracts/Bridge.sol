// SPDX-License-Identifier: MIT

pragma solidity 0.8.28;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/token/ERC1155/utils/ERC1155Holder.sol";
import "./interfaces/ICert.sol";
import "./interfaces/ICarbon.sol";

struct CertInfo {
    address holder;
    string serial;
    uint256 amount;
    uint256 timestamp;
}

contract Bridge is AccessControl, ERC1155Holder
{
    ICert public cert;
    ICarbon public carbon;
    mapping(uint256 => CertInfo) certs;
    uint256 private _autoId;

    constructor(address cert_, address carbon_) {
        cert = ICert(cert_);
        carbon = ICarbon(carbon_);
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _autoId = 1; 
    }

    function tokenize(
        address _to,
        string memory _serial, 
        uint256 _amount
    ) external onlyRole(DEFAULT_ADMIN_ROLE) 
    {
        uint256 _tokenId = cert.mint(address(this), _amount);
        certs[_tokenId] = CertInfo({
            holder: _to,
            serial: _serial,
            amount: _amount,
            timestamp: block.timestamp
        });        
        carbon.mint(_to, _amount);

        _autoId += 1;
    }

    function detokenize(
        uint256 _tokenId,
        uint256 _value
    ) external {
        CertInfo memory _info = certs[_tokenId];
        require(_info.holder == _msgSender(), "no permission");
        carbon.burnFrom(_msgSender(), _value);
        cert.burn(address(this), _tokenId, _value);
    }

    function supportsInterface(bytes4 interfaceId) public view virtual override(ERC1155Holder, AccessControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}