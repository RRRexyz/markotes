import { open } from "@tauri-apps/plugin-dialog";
import { readTextFile } from "@tauri-apps/plugin-fs";

export async function openMarkdownFile() {
    const path = await open({
        multiple: false,
        directory: false,
        filters: [
            {
                "name": "Markdown",
                "extensions": ["md", "markdown"]
            }
        ]
    });
    if (!path) {
        return null;
    }

    const content = await readTextFile(path);
    return content;
}