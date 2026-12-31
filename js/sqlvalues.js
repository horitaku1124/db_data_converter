"use strict";


const SQLValue_NULL     = Symbol('NULL'),
    SQLValue_NUMBER   = Symbol('NUMBER'),
    SQLValue_STRING   = Symbol('STRING'),
    SQLValue_FUNCTION = Symbol('FUNCTION');
const toString = Symbol('TO_STRING');
Symbol.prototype[toString] = function() {
    let value = "Unknown";
    switch (this) {
        case SQLValue_NULL:
            value = "Null";
            break;
        case SQLValue_NUMBER:
            value = "Number";
            break;
        case SQLValue_STRING:
            value = "String";
            break;
        case SQLValue_FUNCTION:
            value = "Function";
            break;
    }
    return value;
};

const SQLValue_Select = [
    SQLValue_NULL[toString](),
    SQLValue_NUMBER[toString](),
    SQLValue_STRING[toString](),
    SQLValue_FUNCTION[toString](),
];
class SQLValue {
    constructor (value, type) {
        this._value = value;
        if (typeof type === 'undefined') {
            if (value === null) {
                type = SQLValue_NULL;
            } else if(typeof value === 'string') {
                type = SQLValue_STRING;
            }
        }
        this._type = type;
    }
    get type() {
        return this._type;
    }
    get value() {
        return this._value;
    }
    clone() {
        return new SQLValue(this._value, this._type);
    }
    static fromInput(value, format) {
        if (value.length >= 2 && value.startsWith("'") && value.endsWith("'")) {
            return new SQLValue(value.slice(1, -1), SQLValue_STRING);
        }
        if (format === 'tsv' ? value === '' : value.toUpperCase() === 'NULL') {
            return new SQLValue(null, SQLValue_NULL);
        }
        if (format === 'sql') {
            if (/^\S+\(\)$/.test(value)) {
                return new SQLValue(value, SQLValue_FUNCTION);
            }
        } else {
            value = value.replace(/^"(.*)"$/, '$1');
        }
        if (value === "0" || /^-?[1-9][\d.]*$/.test(value)) {
            return new SQLValue(value, SQLValue_NUMBER);
        }
        return new SQLValue(value, SQLValue_STRING);
    }
    static fromString(string) {
        if (string === SQLValue_NULL[toString]()) {
            return SQLValue_NULL;
        } else if (string === (SQLValue_STRING[toString]())){
            return SQLValue_STRING;
        } else if (string === (SQLValue_FUNCTION[toString]())){
            return SQLValue_FUNCTION;
        } else if (string === (SQLValue_NUMBER[toString]())){
            return SQLValue_NUMBER;
        }
        return "";
    }
}

module.exports = {
    SQLValue, SQLValue_NULL, SQLValue_NUMBER, SQLValue_STRING, SQLValue_FUNCTION,
    SQLValue_Select, toString
};
