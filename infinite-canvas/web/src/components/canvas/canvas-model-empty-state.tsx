import { useEffect, useId, useState } from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { AlertTriangle, LoaderCircle, RotateCw } from "lucide-react";
import { useTranslation } from "react-i18next";

import { LOCAL_GATEWAY_ROOT_URL, refreshLocalGatewayModels, useComfyUIStatus, type ComfyUIStatus } from "@/hooks/use-local-gateway-sync";
import { cn } from "@/lib/utils";
import type { ModelCapability } from "@/stores/use-config-store";

type CanvasModelEmptyStateProps = {
    capability?: ModelCapability;
    className?: string;
    onOpenConfig?: () => void;
};

/** 空状态卡：说清楚为什么没有模型可选，并给出下一步动作。 */
export function CanvasModelEmptyState({ capability, className, onOpenConfig }: CanvasModelEmptyStateProps) {
    const { t } = useTranslation();
    const { status, refresh } = useComfyUIStatus();
    const [restarting, setRestarting] = useState(false);
    const [restartState, setRestartState] = useState<"idle" | "ok" | "error">("idle");
    const [restartError, setRestartError] = useState("");

    const title = capability ? t("settingsPanels.model.empty.title", { capability: t(`settingsPanels.model.capabilities.${capability}`) }) : t("settingsPanels.model.empty.titleGeneric");
    const reason =
        status.phase === "offline"
            ? t("settingsPanels.model.empty.reasonOffline")
            : status.phase === "no-workflow"
              ? t("settingsPanels.model.empty.reasonNoWorkflow")
              : status.phase === "ready"
                ? t("settingsPanels.model.empty.reasonNoCapability")
                : status.phase === "loading"
                  ? t("settingsPanels.model.empty.reasonLoading")
                  : t("settingsPanels.model.empty.reasonUnknown");
    // 拿到过网关统计才知道重启接口不可用；状态未知时先让用户试，失败会给出原因。
    const canRestart = status.phase === "unknown" || status.phase === "loading" || status.restartAvailable;

    const restartComfy = async () => {
        setRestarting(true);
        setRestartState("idle");
        setRestartError("");
        try {
            const response = await fetch(`${LOCAL_GATEWAY_ROOT_URL}/api/system/restart-comfy`, { method: "POST" });
            const data = (await response.json().catch(() => ({}))) as unknown;
            const rejected = !response.ok || (typeof data === "object" && data !== null && (data as { ok?: unknown }).ok === false);
            if (rejected) throw new Error(restartErrorText(data) || t("settingsPanels.model.empty.restartRejected"));
            setRestartState("ok");
            refreshLocalGatewayModels();
            refresh();
        } catch (error) {
            setRestartState("error");
            setRestartError(error instanceof Error ? error.message : String(error));
        } finally {
            setRestarting(false);
        }
    };

    return (
        <div className={cn("w-80 max-w-[calc(100vw-24px)] space-y-3 rounded-xl border border-border/70 bg-popover p-3 text-popover-foreground shadow-xl", className)}>
            <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-500" />
                <div className="min-w-0 space-y-1">
                    <div className="text-sm font-medium">{title}</div>
                    <div className="text-xs leading-5 opacity-80">{reason}</div>
                    <div className="text-xs leading-5 opacity-70">{t("settingsPanels.model.addFirstLocal")}</div>
                </div>
            </div>
            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200 dark:hover:bg-amber-950/50"
                    disabled={restarting || !canRestart}
                    onClick={() => void restartComfy()}
                >
                    {restarting ? <LoaderCircle className="size-3.5 animate-spin" /> : <RotateCw className="size-3.5" />}
                    {restarting ? t("settingsPanels.model.empty.restarting") : t("settingsPanels.model.empty.restart")}
                </button>
                {onOpenConfig ? (
                    <button
                        type="button"
                        className="inline-flex h-8 items-center rounded-full border border-border px-3 text-xs font-medium transition-colors hover:bg-accent"
                        onClick={onOpenConfig}
                    >
                        {t("settingsPanels.model.empty.openConfig")}
                    </button>
                ) : null}
            </div>
            {restartState === "ok" ? <div className="text-xs text-emerald-600 dark:text-emerald-400">{t("settingsPanels.model.empty.restartOk")}</div> : null}
            {restartState === "error" ? <div className="text-xs text-red-600 dark:text-red-400">{t("settingsPanels.model.empty.restartFailed", { message: restartError })}</div> : null}
            {status.phase !== "unknown" && status.phase !== "loading" && !status.restartAvailable ? <div className="text-xs opacity-70">{t("settingsPanels.model.empty.restartUnavailable")}</div> : null}
        </div>
    );
}

type CanvasModelEmptyStatePickerProps = {
    capability?: ModelCapability;
    label: string;
    hint: string;
    triggerClassName?: string;
    onOpenConfig?: () => void;
};

/** 本地模式没有模型时的选择器：点开就地给出空状态卡，而不是跳去配置弹窗。 */
export function CanvasModelEmptyStatePicker({ capability, label, hint, triggerClassName, onOpenConfig }: CanvasModelEmptyStatePickerProps) {
    const pickerId = useId();
    const [open, setOpen] = useState(false);

    // 与普通下拉共用 model-picker-open 协议：同一时刻只展开一个选择器。
    useEffect(() => {
        const closeOtherPicker = (event: Event) => {
            if ((event as CustomEvent<string>).detail !== pickerId) setOpen(false);
        };
        window.addEventListener("model-picker-open", closeOtherPicker);
        return () => window.removeEventListener("model-picker-open", closeOtherPicker);
    }, [pickerId]);

    return (
        <PopoverPrimitive.Root
            open={open}
            onOpenChange={(nextOpen) => {
                if (nextOpen) window.dispatchEvent(new CustomEvent("model-picker-open", { detail: pickerId }));
                setOpen(nextOpen);
            }}
        >
            <PopoverPrimitive.Trigger asChild>
                <button
                    type="button"
                    className={cn(
                        "canvas-composer-model-picker h-8 w-fit max-w-full gap-2 rounded-full border border-amber-300 bg-transparent px-3 text-sm font-normal shadow-sm transition-colors dark:border-amber-900/60",
                        triggerClassName,
                    )}
                    title={hint}
                    onMouseDown={(event) => event.stopPropagation()}
                    onPointerDown={(event) => event.stopPropagation()}
                >
                    <AlertTriangle className="size-4 shrink-0 text-amber-500" />
                    <span className="canvas-model-picker-text min-w-0 flex-1 truncate text-left">{label}</span>
                </button>
            </PopoverPrimitive.Trigger>
            <PopoverPrimitive.Portal>
                <PopoverPrimitive.Content
                    data-canvas-no-zoom
                    side="bottom"
                    align="start"
                    sideOffset={6}
                    className="z-[1200] outline-none"
                    onWheelCapture={(event) => event.stopPropagation()}
                >
                    <CanvasModelEmptyState capability={capability} onOpenConfig={onOpenConfig} />
                </PopoverPrimitive.Content>
            </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>
    );
}

/** 网关错误体有多种形状：{error:"..."}、{error:{message,details}}、{message}、{details:{error}}，逐级降级取真实原因。 */
function restartErrorText(payload: unknown): string {
    if (typeof payload === "string") return payload.trim();
    if (!payload || typeof payload !== "object") return "";
    const record = payload as { message?: unknown; error?: unknown; details?: { error?: unknown } };
    if (typeof record.message === "string" && record.message.trim()) return record.message.trim();
    if (typeof record.details?.error === "string" && record.details.error.trim()) return record.details.error.trim();
    if (typeof record.error === "string" && record.error.trim()) return record.error.trim();
    if (record.error && typeof record.error === "object") {
        const nested = record.error as { message?: unknown; details?: { error?: unknown } };
        if (typeof nested.message === "string" && nested.message.trim()) return nested.message.trim();
        if (typeof nested.details?.error === "string" && nested.details.error.trim()) return nested.details.error.trim();
    }
    return "";
}

type ComfyUIStatusDotProps = {
    /** 已有统计结果时直接传入，省掉组件自己的轮询。 */
    status?: ComfyUIStatus;
    className?: string;
};

/** ComfyUI 在线/离线状态点：与空状态卡复用同一份网关统计。 */
export function ComfyUIStatusDot({ status: providedStatus, className }: ComfyUIStatusDotProps) {
    const { t } = useTranslation();
    const { status: polled } = useComfyUIStatus(10000, !providedStatus);
    const status = providedStatus ?? polled;
    const online = status.phase === "ready" || status.phase === "no-workflow";
    const label = status.phase === "offline" ? t("settingsPanels.model.comfyStatus.offline") : online ? t("settingsPanels.model.comfyStatus.online") : t("settingsPanels.model.comfyStatus.unknown");
    return (
        <span className={cn("inline-flex items-center", className)} title={label}>
            <span className="size-2 rounded-full" style={{ background: online ? "#22c55e" : status.phase === "offline" ? "#dc2626" : "#f59e0b" }} />
        </span>
    );
}
