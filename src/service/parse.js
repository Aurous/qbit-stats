const UNITS = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

const toNumber = (value) => {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
};

class Parser {
    constructor(value) {
        this.value = toNumber(value);
    }

    // Bytes as a readable size, e.g. 1536 -> "1.5 KB"
    convert = () => {
        let size = Math.max(this.value, 0);
        let unit = 0;
        // Compare the rounded size so 1048575 becomes "1 MB", not "1024 KB"
        while (Number(size.toFixed(2)) >= 1024 && unit < UNITS.length - 1) {
            size /= 1024;
            unit += 1;
        }
        return `${Number(size.toFixed(2))} ${UNITS[unit]}`;
    };

    // Bytes per second as a readable speed, e.g. "1.5 KB/s"
    live = () => `${this.convert()}/s`;

    round = (digits = 2) => this.value.toFixed(digits);

    toMB = () => this.value / (1024 * 1024);
}

const parse = (value) => new Parser(value);

export default parse;
