export const documentState = $state({
    path: "",
    content: "",
    savedContent: "",
    revision: 0,
});

export function loadDocument(path: string, content: string) {
    const text = content.replace(/\r\n?/g, "\n");
    documentState.path = path,
    documentState.content = text;
    documentState.savedContent = text;
    documentState.revision += 1;
}

export function updateDocument(content: string) {
    documentState.content = content;
}

export function isDocumentDirty(): boolean {
    return documentState.content !== documentState.savedContent;
}