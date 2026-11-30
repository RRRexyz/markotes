<script lang="ts">
    import { onMount } from "svelte";
    import { basicSetup } from "codemirror";
    import { EditorState } from "@codemirror/state";
    import { EditorView } from "@codemirror/view";
    import { markdown } from "@codemirror/lang-markdown";

    let container: HTMLDivElement;
    let view: EditorView;

    onMount(() => {
        const state = EditorState.create({
            doc: "# Hello Markdown\n\n这是我的编辑器。",
            extensions: [basicSetup, markdown(), EditorView.lineWrapping],
        });

        view = new EditorView({
            state,
            parent: container,
        });

        return () => {
            view.destroy();
        };
    });
</script>

<div class="editor" bind:this={container}></div>

<style>
    .editor {
        width: 100%;
        padding-top: 1em;
    }
</style>
