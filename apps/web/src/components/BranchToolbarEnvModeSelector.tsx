import { FolderGit2Icon, FolderGitIcon, FolderIcon } from "lucide-react";
import { memo, useMemo } from "react";

import {
  resolveCurrentWorkspaceLabel,
  resolveEnvModeLabel,
  resolveLockedWorkspaceLabel,
  resolveWorktreeFromDefaultLabel,
  shouldOfferWorktreeFromDefault,
  WORKTREE_FROM_DEFAULT_SELECT_VALUE,
  type EnvMode,
} from "./BranchToolbar.logic";
import {
  Select,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

interface BranchToolbarEnvModeSelectorProps {
  envLocked: boolean;
  effectiveEnvMode: EnvMode;
  activeWorktreePath: string | null;
  defaultBranchName: string | null;
  currentBranchName: string | null;
  onEnvModeChange: (mode: EnvMode) => void;
  onSelectWorktreeFromDefault: (defaultBranchName: string) => void;
}

export const BranchToolbarEnvModeSelector = memo(function BranchToolbarEnvModeSelector({
  envLocked,
  effectiveEnvMode,
  activeWorktreePath,
  defaultBranchName,
  currentBranchName,
  onEnvModeChange,
  onSelectWorktreeFromDefault,
}: BranchToolbarEnvModeSelectorProps) {
  const offerWorktreeFromDefault = shouldOfferWorktreeFromDefault({
    activeWorktreePath,
    defaultBranchName,
    currentBranchName,
  });

  const envModeItems = useMemo(() => {
    const items: Array<{ value: string; label: string }> = [
      { value: "local", label: resolveCurrentWorkspaceLabel(activeWorktreePath) },
      { value: "worktree", label: resolveEnvModeLabel("worktree") },
    ];
    if (offerWorktreeFromDefault && defaultBranchName) {
      items.push({
        value: WORKTREE_FROM_DEFAULT_SELECT_VALUE,
        label: resolveWorktreeFromDefaultLabel(defaultBranchName),
      });
    }
    return items;
  }, [activeWorktreePath, defaultBranchName, offerWorktreeFromDefault]);

  if (envLocked) {
    return (
      <span className="inline-flex items-center gap-1 border border-transparent px-[calc(--spacing(3)-1px)] text-sm font-medium text-muted-foreground/70 sm:text-xs">
        {activeWorktreePath ? (
          <>
            <FolderGitIcon className="size-3" />
            {resolveLockedWorkspaceLabel(activeWorktreePath)}
          </>
        ) : (
          <>
            <FolderIcon className="size-3" />
            {resolveLockedWorkspaceLabel(activeWorktreePath)}
          </>
        )}
      </span>
    );
  }

  return (
    <Select
      value={effectiveEnvMode}
      onValueChange={(value) => {
        const raw = value as string;
        if (raw === WORKTREE_FROM_DEFAULT_SELECT_VALUE) {
          if (defaultBranchName) {
            onSelectWorktreeFromDefault(defaultBranchName);
          }
          return;
        }
        onEnvModeChange(raw as EnvMode);
      }}
      items={envModeItems}
    >
      <SelectTrigger variant="ghost" size="xs" className="font-medium" aria-label="Workspace">
        {effectiveEnvMode === "worktree" ? (
          <FolderGit2Icon className="size-3" />
        ) : activeWorktreePath ? (
          <FolderGitIcon className="size-3" />
        ) : (
          <FolderIcon className="size-3" />
        )}
        <SelectValue />
      </SelectTrigger>
      <SelectPopup>
        <SelectGroup>
          <SelectGroupLabel>Workspace</SelectGroupLabel>
          <SelectItem value="local">
            <span className="inline-flex items-center gap-1.5">
              {activeWorktreePath ? (
                <FolderGitIcon className="size-3" />
              ) : (
                <FolderIcon className="size-3" />
              )}
              {resolveCurrentWorkspaceLabel(activeWorktreePath)}
            </span>
          </SelectItem>
          <SelectItem value="worktree">
            <span className="inline-flex items-center gap-1.5">
              <FolderGit2Icon className="size-3" />
              {resolveEnvModeLabel("worktree")}
            </span>
          </SelectItem>
          {offerWorktreeFromDefault && defaultBranchName ? (
            <SelectItem value={WORKTREE_FROM_DEFAULT_SELECT_VALUE}>
              <span className="inline-flex items-center gap-1.5">
                <FolderGit2Icon className="size-3" />
                {resolveWorktreeFromDefaultLabel(defaultBranchName)}
              </span>
            </SelectItem>
          ) : null}
        </SelectGroup>
      </SelectPopup>
    </Select>
  );
});
