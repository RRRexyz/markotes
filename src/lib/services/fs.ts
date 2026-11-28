import { open } from "@tauri-apps/plugin-dialog";
import { readTextFile } from "@tauri-apps/plugin-fs";
import { info } from "@tauri-apps/plugin-log";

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
    await info(`读取文件 ${path} 成功`);
    await info(`内容为：\n ${content}`);
    return { path, content };
}