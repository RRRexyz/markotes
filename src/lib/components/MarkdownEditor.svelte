<script lang="ts">
    import { onMount, untrack } from "svelte";
    import { EditorView } from "@codemirror/view";
    import { EditorState, Annotation } from "@codemirror/state";
    import { basicSetup } from "codemirror";
    import { markdown } from "@codemirror/lang-markdown";

    interface Props {
        value: string;
        onChange: (content: string) => void;
    }

    let { value, onChange }: Props = $props();

    let container: HTMLDivElement;
    let view = $state.raw<EditorView>();

    const externalUpdate = Annotation.define<boolean>();

    // 初始化 CodeMirror
    onMount(() => {
        const editor = new EditorView({
            state: EditorState.create({
                doc: value,
                extensions: [
                    basicSetup,
                    markdown(),
                    EditorView.lineWrapping,

                    // CodeMirror -> 文档状态
                    EditorView.updateListener.of((update) => {
                        if (
                            update.docChanged &&
                            !update.transactions.some((tr) =>
                                tr.annotation(externalUpdate),
                            )
                        ) {
                            onChange(update.state.doc.toString());
                        }
                    }),
                ],
            }),
            parent: container,
        });

        view = editor;

        return () => editor.destroy();
    });

    // 文档状态 -> CodeMirror
    $effect(() => {
        const content = value;
        const editor = view;

        if (!editor) {
            return;
        }

        if (editor.state.doc.toString() !== content) {
            untrack(() => {
                editor.dispatch({
                    changes: {
                        from: 0,
                        to: editor.state.doc.length,
                        insert: content,
                    },
                    annotations: externalUpdate.of(true),
                });
            });
        }
    });
</script>

<div class="editor" bind:this={container}></div>

<style>
    .editor {
        width: 100%;
        padding-top: 1em;
    }
</style>
