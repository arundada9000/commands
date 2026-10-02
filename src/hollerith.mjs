/* IBM punched card code for printable ASCII (the ANSI X3.26 assignments).
   Each value lists the rows punched in one column: zones 12, 11, 0, then digits 1 to 9. */
const T = {};
const put = (chars, zones, from = 1) => [...chars].forEach((c, i) => (T[c] = [...zones, from + i]));
[..."0123456789"].forEach((c, i) => (T[c] = [i]));
put("ABCDEFGHI", [12]); put("JKLMNOPQR", [11]); put("STUVWXYZ", [0], 2);
put("abcdefghi", [12, 0]); put("jklmnopqr", [12, 11]); put("stuvwxyz", [11, 0], 2);
Object.assign(T, {
  " ": [], "&": [12], "-": [11], "/": [0, 1],
  "[": [12, 2, 8], ".": [12, 3, 8], "<": [12, 4, 8], "(": [12, 5, 8], "+": [12, 6, 8], "!": [12, 7, 8],
  "]": [11, 2, 8], "$": [11, 3, 8], "*": [11, 4, 8], ")": [11, 5, 8], ";": [11, 6, 8], "^": [11, 7, 8],
  "\\": [0, 2, 8], ",": [0, 3, 8], "%": [0, 4, 8], "_": [0, 5, 8], ">": [0, 6, 8], "?": [0, 7, 8],
  "`": [1, 8], ":": [2, 8], "#": [3, 8], "@": [4, 8], "'": [5, 8], "=": [6, 8], "\"": [7, 8],
  "{": [12, 0], "}": [11, 0], "|": [12, 11], "~": [11, 0, 1],
});
export const HOLLERITH = T;
/* Row number to vertical position: 12 is the top row, 11 next, then 0 to 9. */
export const rowIndex = (r) => (r === 12 ? 0 : r === 11 ? 1 : r + 2);
