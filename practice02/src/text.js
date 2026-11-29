// Повертає найдовше слово рядка.
function longestWord(text) {
    const words = text.match(/[\p{L}\p{N}]+/gu) || [];
    let longest = "";

    for (const word of words) {
        if (word.length > longest.length) {
            longest = word;
        }
    }

    return longest;
}

module.exports = { longestWord };