/**
 * Lightweight fuzzy search tuned for desktop application names and keywords.
 */
export class SearchIndex {
    constructor() {
        this._records = [];
        this._history = [];
    }

    rebuild(apps) {
        this._records = apps.map(app => ({
            app,
            haystack: `${app.name} ${app.description} ${app.executable} ${app.categories.join(' ')} ${app.keywords.join(' ')}`.toLowerCase(),
        }));
    }

    query(text, limit = 50) {
        const needle = text.trim().toLowerCase();
        if (!needle)
            return this._records.slice(0, limit).map(record => record.app);
        this._remember(needle);
        return this._records
            .map(record => ({app: record.app, score: this._score(record, needle)}))
            .filter(result => result.score > 0)
            .sort((a, b) => b.score - a.score || a.app.name.localeCompare(b.app.name))
            .slice(0, limit)
            .map(result => result.app);
    }

    history() {
        return [...this._history];
    }

    _score(record, needle) {
        const name = record.app.name.toLowerCase();
        if (name === needle)
            return 1000;
        if (name.startsWith(needle))
            return 800 - name.length;
        if (record.haystack.includes(needle))
            return 500 - record.haystack.indexOf(needle);

        let score = 0;
        let index = 0;
        for (const char of needle) {
            const found = record.haystack.indexOf(char, index);
            if (found === -1)
                return 0;
            score += Math.max(1, 30 - (found - index));
            index = found + 1;
        }
        return score;
    }

    _remember(needle) {
        this._history = [needle, ...this._history.filter(item => item !== needle)].slice(0, 20);
    }
}
