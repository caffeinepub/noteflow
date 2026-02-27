import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code2,
  Eraser,
  AlignLeft,
  AlignCenter,
  AlignRight,
} from "lucide-react";

interface ToolbarButtonProps {
  icon: React.ReactNode;
  label: string;
  command: string;
  value?: string;
  onClick: (command: string, value?: string) => void;
  isActive?: boolean;
}

function ToolbarButton({ icon, label, command, value, onClick, isActive }: ToolbarButtonProps) {
  return (
    <TooltipProvider delayDuration={400}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault(); // Prevent losing focus
              onClick(command, value);
            }}
            className={`
              p-1.5 rounded-md text-sm transition-all duration-150
              hover:text-foreground focus-visible:outline-none
              focus-visible:ring-1 focus-visible:ring-ring
              ${
                isActive
                  ? "text-foreground"
                  : "text-muted-foreground"
              }
            `}
            style={
              isActive
                ? {
                    background: "linear-gradient(135deg, rgba(102,126,234,0.3), rgba(240,147,251,0.2))",
                    boxShadow: "0 0 8px rgba(102,126,234,0.25)",
                  }
                : {}
            }
            aria-label={label}
          >
            {icon}
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          <p className="text-xs">{label}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function Divider() {
  return <div className="w-px h-5 bg-border mx-0.5 shrink-0" />;
}

interface RichTextToolbarProps {
  onCommand: (command: string, value?: string) => void;
}

export function RichTextToolbar({ onCommand }: RichTextToolbarProps) {
  return (
    <div
      className="flex items-center gap-0.5 px-3 py-2 overflow-x-auto flex-wrap"
      style={{
        borderBottom: "1px solid rgba(102,126,234,0.15)",
        background: "rgba(0,0,0,0.2)",
      }}
    >
      <ToolbarButton icon={<Bold size={15} />} label="Bold (Ctrl+B)" command="bold" onClick={onCommand} />
      <ToolbarButton icon={<Italic size={15} />} label="Italic (Ctrl+I)" command="italic" onClick={onCommand} />
      <ToolbarButton icon={<Underline size={15} />} label="Underline (Ctrl+U)" command="underline" onClick={onCommand} />
      <ToolbarButton icon={<Strikethrough size={15} />} label="Strikethrough" command="strikeThrough" onClick={onCommand} />

      <Divider />

      <ToolbarButton
        icon={<Heading1 size={15} />}
        label="Heading 1"
        command="formatBlock"
        value="h1"
        onClick={onCommand}
      />
      <ToolbarButton
        icon={<Heading2 size={15} />}
        label="Heading 2"
        command="formatBlock"
        value="h2"
        onClick={onCommand}
      />
      <ToolbarButton
        icon={<Heading3 size={15} />}
        label="Heading 3"
        command="formatBlock"
        value="h3"
        onClick={onCommand}
      />

      <Divider />

      <ToolbarButton
        icon={<List size={15} />}
        label="Bullet List"
        command="insertUnorderedList"
        onClick={onCommand}
      />
      <ToolbarButton
        icon={<ListOrdered size={15} />}
        label="Numbered List"
        command="insertOrderedList"
        onClick={onCommand}
      />
      <ToolbarButton
        icon={<Quote size={15} />}
        label="Blockquote"
        command="formatBlock"
        value="blockquote"
        onClick={onCommand}
      />
      <ToolbarButton
        icon={<Code2 size={15} />}
        label="Code Block"
        command="formatBlock"
        value="pre"
        onClick={onCommand}
      />

      <Divider />

      <ToolbarButton icon={<AlignLeft size={15} />} label="Align Left" command="justifyLeft" onClick={onCommand} />
      <ToolbarButton icon={<AlignCenter size={15} />} label="Align Center" command="justifyCenter" onClick={onCommand} />
      <ToolbarButton icon={<AlignRight size={15} />} label="Align Right" command="justifyRight" onClick={onCommand} />

      <Divider />

      <ToolbarButton
        icon={<Eraser size={15} />}
        label="Clear Formatting"
        command="removeFormat"
        onClick={onCommand}
      />
    </div>
  );
}
