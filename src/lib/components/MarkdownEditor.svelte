<script lang="ts">
    import { onMount } from "svelte";
    import { basicSetup } from "codemirror";
    import { EditorState } from "@codemirror/state";
    import { EditorView } from "@codemirror/view";
    import { markdown } from "@codemirror/lang-markdown";

    let container: HTMLDivElement;
    let view: EditorView;

    onMount(() => {
        view = new EditorView({
            state: createState("# Hello Markdown\n\n这是我的编辑器。"),
            parent: container,
        });

        return () => {
            view.destroy();
        };
    });

    function createState(content: string) {
        return EditorState.create({
            doc: content,
            extensions: [basicSetup, markdown(), EditorView.lineWrapping],
        });
    }

    export function getMarkdown(): string {
        return view.state.doc.toString();
    }

    export function setMarkdown(content: string) {
        view.setState(createState(content));
    }
</script>

<div class="editor" bind:this={container}></div>

<style>
    .editor {
        width: 100%;
        padding-top: 1em;
    }
</style>
