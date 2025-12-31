import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Plus, Save, X, Edit3, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { SECTION_LABELS, ResumeSectionType } from '@/utils/constants';

interface SectionEditorProps {
  sectionType: ResumeSectionType;
  content: string | string[];
  onSave: (content: string | string[]) => void;
  onImproveWithAI: () => Promise<void>;
  isImproving?: boolean;
}

const SectionEditor = ({
  sectionType,
  content,
  onSave,
  onImproveWithAI,
  isImproving = false,
}: SectionEditorProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(content);
  const [newItem, setNewItem] = useState('');
  const [showAddInput, setShowAddInput] = useState(false);

  const isArrayContent = Array.isArray(content);

  const handleSave = () => {
    onSave(editedContent);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedContent(content);
    setIsEditing(false);
  };

  const handleAddItem = () => {
    if (newItem.trim() && isArrayContent) {
      const newContent = [...(editedContent as string[]), newItem.trim()];
      setEditedContent(newContent);
      onSave(newContent);
      setNewItem('');
      setShowAddInput(false);
    }
  };

  const handleRemoveItem = (index: number) => {
    if (isArrayContent) {
      const newContent = (editedContent as string[]).filter((_, i) => i !== index);
      setEditedContent(newContent);
      onSave(newContent);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-lg overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-3 bg-muted/50 border-b border-border">
        <h3 className="font-semibold text-foreground">{SECTION_LABELS[sectionType]}</h3>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onImproveWithAI}
            disabled={isImproving}
            className="text-primary hover:text-primary/80 hover:bg-primary/10"
          >
            {isImproving ? (
              <Loader2 className="w-4 h-4 mr-1 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 mr-1" />
            )}
            Improve with AI
          </Button>
          {!isEditing && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(true)}
              className="text-muted-foreground hover:text-foreground"
            >
              <Edit3 className="w-4 h-4 mr-1" />
              Edit
            </Button>
          )}
        </div>
      </div>

      <div className="p-4">
        {isEditing ? (
          <div className="space-y-3">
            {isArrayContent ? (
              <div className="space-y-2">
                {(editedContent as string[]).map((item, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      value={item}
                      onChange={(e) => {
                        const newContent = [...(editedContent as string[])];
                        newContent[index] = e.target.value;
                        setEditedContent(newContent);
                      }}
                      className="flex-1"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveItem(index)}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <Textarea
                value={editedContent as string}
                onChange={(e) => setEditedContent(e.target.value)}
                rows={5}
                className="resize-none"
                placeholder={`Enter your ${SECTION_LABELS[sectionType].toLowerCase()}...`}
              />
            )}
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={handleCancel}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleSave}>
                <Save className="w-4 h-4 mr-1" />
                Save
              </Button>
            </div>
          </div>
        ) : (
          <div>
            {isArrayContent ? (
              <div className="space-y-2">
                {(content as string[]).map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 px-3 py-2 bg-muted/50 rounded-md"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                    <span className="text-sm text-foreground">{item}</span>
                  </div>
                ))}
                {(content as string[]).length === 0 && (
                  <p className="text-sm text-muted-foreground italic">No items added yet</p>
                )}
              </div>
            ) : (
              <p className="text-sm text-foreground whitespace-pre-wrap">
                {content || <span className="italic text-muted-foreground">No content added yet</span>}
              </p>
            )}
          </div>
        )}

        {isArrayContent && (
          <div className="mt-4 pt-4 border-t border-border">
            {showAddInput ? (
              <div className="flex items-center gap-2">
                <Input
                  value={newItem}
                  onChange={(e) => setNewItem(e.target.value)}
                  placeholder="Add new item..."
                  onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
                  className="flex-1"
                />
                <Button size="sm" onClick={handleAddItem}>
                  Add
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowAddInput(false);
                    setNewItem('');
                  }}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAddInput(true)}
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add New Item
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="px-4 py-2 bg-accent/30 border-t border-border">
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <AlertIcon className="w-3 h-3" />
          Ensure all information is truthful. We do not fabricate experience.
        </p>
      </div>
    </motion.div>
  );
};

const AlertIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

export default SectionEditor;
