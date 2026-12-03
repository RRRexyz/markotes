import { open } from "@tauri-apps/plugin-dialog";
import { readTextFile, writeTextFile } from "@tauri-apps/plugin-fs";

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
    return { path, content };
}

export async function saveMarkdownFile(path: string, content: string) {
    await writeTextFile(path, content);
}