import '@blocknote/core/fonts/inter.css';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/mantine/style.css';
import { useCreateBlockNote } from '@blocknote/react';
import styles from './BlockNoteEditor.module.scss';
import { useCallback } from 'react';

interface BlockNoteEditorProps {
    data: string;
    isReadOnly: boolean;
    setData?: (data: string) => void;
}

const BlackNoteEditor = ({ data, isReadOnly, setData }: BlockNoteEditorProps) => {
    const editor = useCreateBlockNote({
        initialContent:
            data?.length > 0
                ? JSON.parse(data)
                : [
                      {
                          id: 'initial-block',
                          type: 'paragraph',
                          props: {},
                          content: [
                              {
                                  type: 'text',
                                  text: 'Enter your details',
                                  styles: {},
                              },
                          ],
                          children: [],
                      },
                  ],
    });
    const handleInput = useCallback(() => {
        const value = JSON.stringify(editor.document);
        if (setData) {
            setData(value);
        }
    }, [editor.document, setData]);

    return (
        <div>
            <BlockNoteView
                editable={!isReadOnly}
                onChange={handleInput}
                editor={editor}
                theme="light"
                className={styles.root}
                style={{ border: '1px solid #cfd9e0', borderRadius: '5px' }}
            />
        </div>
    );
};
export default BlackNoteEditor;
