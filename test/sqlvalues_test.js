"use strict";

const assert = require('assert');
const QueryParser = require('../js/query_parser');
const SeparatedValue = require('../js/separated_value');
const {
    SQLValue, SQLValue_STRING, SQLValue_NUMBER, SQLValue_NULL, SQLValue_FUNCTION
} = require('../js/sqlvalues');

describe('Importing single-quoted values', () => {
    function checkCells(cells, format, expected) {
        const values = cells.map(cell => SQLValue.fromInput(cell, format));
        assert.deepStrictEqual(values.map(cell => [cell.value, cell.type]), expected);
    }

    it('distinguishes quoted and unquoted numbers in Workbench and TSV input', () => {
        const expected = [
            ['01', SQLValue_STRING], ['12345', SQLValue_STRING], ['12345', SQLValue_NUMBER],
            ['0', SQLValue_STRING], ['0', SQLValue_NUMBER]
        ];
        checkCells(SeparatedValue.parse("'01', '12345', 12345, '0', 0"), 'workbench', expected);
        checkCells("'01'\t'12345'\t12345\t'0'\t0".split('\t'), 'tsv', expected);
    });

    it('preserves quoted strings across SQL rows without changing the default parser output', () => {
        const parser = new QueryParser();
        const sql = "INSERT INTO t(a,b,c,d) VALUES ('12345',12345,'NULL',NULL),('-3.5',-3.5,'now()',now());";
        const [result] = parser.convert(sql, { preserveSingleQuotes: true });
        checkCells(result.records[0], 'sql', [
            ['12345', SQLValue_STRING], ['12345', SQLValue_NUMBER], ['NULL', SQLValue_STRING], [null, SQLValue_NULL]
        ]);
        checkCells(result.records[1], 'sql', [
            ['-3.5', SQLValue_STRING], ['-3.5', SQLValue_NUMBER], ['now()', SQLValue_STRING], ['now()', SQLValue_FUNCTION]
        ]);
        assert.deepStrictEqual(parser.convert(sql)[0].records[0], ['12345', '12345', 'NULL', 'NULL']);
    });

    it('keeps the null conventions of each input format', () => {
        checkCells(["''", 'NULL'], 'workbench', [['', SQLValue_STRING], [null, SQLValue_NULL]]);
        checkCells(["''", '', 'NULL'], 'tsv', [['', SQLValue_STRING], [null, SQLValue_NULL], ['NULL', SQLValue_STRING]]);
    });
});
