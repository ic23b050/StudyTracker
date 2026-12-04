import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { taskPriorities, taskPriorityKey } from "@/i18n/trackerLabels.js";
import { useLanguage } from "@/i18n/useLanguage.js";

export default function TaskPrioritySelect({ value, onValueChange, disabled, label, className }) {
  const { t } = useLanguage();

  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger aria-label={label} className={className}>
        <SelectValue>{(priority) => t(taskPriorityKey(priority))}</SelectValue>
      </SelectTrigger>

      <SelectContent>
        {taskPriorities.map((priority) => (
          <SelectItem key={priority} value={priority}>{t(taskPriorityKey(priority))}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
