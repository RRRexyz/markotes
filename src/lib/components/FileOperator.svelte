<script lang="ts">
    import { openMarkdownFile, saveMarkdownFile } from "$lib/services/fs";
    import {
        documentState,
        isDocumentDirty,
        loadDocument,
    } from "$lib/states/document.svelte";

    interface Props {
        path: string;
        content: string;
    }
    let { path: file_opened_path, content }: Props = $props();

    let dirty = $derived(Boolean(file_opened_path) && isDocumentDirty());
    let fileOperationPending = $state(false);

    async function loadMarkdown() {
        if (fileOperationPending) {
            return;
        }

        fileOperationPending = true;
        try {
            const md = await openMarkdownFile();
            if (md !== null) {
                loadDocument(md.path, md.content);
            }
        } finally {
            fileOperationPending = false;
        }
    }

    async function saveMarkdown() {
        if (!file_opened_path || fileOperationPending) {
            return;
        }

        const contentToSave = content;
        fileOperationPending = true;
        try {
            await saveMarkdownFile(file_opened_path, contentToSave);
            documentState.savedContent = contentToSave;
        } finally {
            fileOperationPending = false;
        }
    }
</script>

<div class="button-group">
    <button type="button" onclick={loadMarkdown} disabled={fileOperationPending}>
        打开文件
    </button>
    <button
        type="button"
        onclick={saveMarkdown}
        disabled={!file_opened_path || fileOperationPending}
    >
        保存文件
    </button>
    <span class:dirty>{file_opened_path}{dirty ? "*" : ""}</span>
</div>

<style>
    button {
        border-radius: 8px;
        border: 1px solid transparent;
        padding: 0.6em 1.2em;
        font-size: 1em;
        font-weight: 500;
        font-family: inherit;
        color: #0f0f0f;
        background-color: #ffffff;
        transition: border-color 0.25s;
        box-shadow: 0 2px 2px rgba(0, 0, 0, 0.2);
    }

    button {
        cursor: pointer;
    }

    button:hover {
        border-color: #396cd8;
    }
    button:active {
        border-color: #396cd8;
        background-color: #e8e8e8;
    }

    button {
        outline: none;
    }

    @media (prefers-color-scheme: dark) {
        :root {
            color: #f6f6f6;
            background-color: #2f2f2f;
        }

        button {
            color: #ffffff;
            background-color: #0f0f0f98;
        }
        button:active {
            background-color: #0f0f0f69;
        }
    }

    .button-group {
        display: flex;
        gap: 1em;
    }

    .dirty {
        font-style: italic;
    }
</style>
