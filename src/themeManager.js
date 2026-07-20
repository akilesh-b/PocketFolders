/**
 * Applies CSS variables and style classes based on the configured theme.
 */
export class ThemeManager {
    classForFolder(folder) {
        return `pocketfolders-folder pocketfolders-theme-${folder.theme}`;
    }

    folderStyle(folder, config) {
        return [
            `border-radius: ${Math.max(4, config.cornerRadius - 10)}px;`,
            `width: ${config.folderSize}px;`,
        ].join(' ');
    }

    surfaceStyle(folder, config) {
        return [
            `background-color: ${folder.color};`,
            `border-radius: ${Math.max(4, config.cornerRadius - 8)}px;`,
            `min-width: ${config.folderSize - 18}px;`,
            `min-height: ${config.folderSize - 18}px;`,
        ].join(' ');
    }

    popupStyle(config) {
        const alpha = (100 - config.transparency) / 100;
        return [
            `border-radius: ${config.cornerRadius}px;`,
            `width: ${config.popupWidth}px;`,
            `height: ${config.popupHeight}px;`,
            `background-color: rgba(36,39,46,${alpha.toFixed(2)});`,
        ].join(' ');
    }
}
