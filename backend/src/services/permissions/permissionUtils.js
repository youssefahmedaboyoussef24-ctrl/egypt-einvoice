"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PermissionUtils = void 0;
var permissions_1 = require("./permissions");
var PermissionUtils = /** @class */ (function () {
    function PermissionUtils() {
    }
    PermissionUtils.stringifyPermissions = function (permissions) {
        return JSON.stringify(permissions);
    };
    PermissionUtils.parsePermissions = function (permissionsString) {
        try {
            var parsed = JSON.parse(permissionsString);
            if (Array.isArray(parsed)) {
                return parsed.filter(function (p) { return Object.values(permissions_1.Permission).includes(p); });
            }
            return [];
        }
        catch (_a) {
            return [];
        }
    };
    PermissionUtils.validatePermission = function (permission) {
        return Object.values(permissions_1.Permission).includes(permission);
    };
    PermissionUtils.validatePermissions = function (permissions) {
        return permissions.filter(function (p) { return PermissionUtils.validatePermission(p); });
    };
    return PermissionUtils;
}());
exports.PermissionUtils = PermissionUtils;
