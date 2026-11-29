import { useCallback, useEffect, useState } from "react";

import { isLocalGatewayUrl, LOCAL_GATEWAY_BASE_URL, LOCAL_GATEWAY_MODELS, LOCAL_ONLY } from "@/constant/app-mode";
import { fetchFreeWorkflow } from "@/services/api/free-workflow";
import { markGatewayUp, noteGatewayError } from "@/services/api/gateway-status";
import { encodeChannelModel, guessCapability, modelOptionsFromChannels, useConfigStore, type ModelCapability, type MossModelMeta } from "@/stores/use-config-store";
import { useCustomWorkflowStore } from "@/stores/use-custom-workflow-store";

const SYNC_INTERVAL_MS = 8000;
const REQUEST_TIMEOUT_MS = 4000;

/** 网关根地址：/api/system/* 这类接口不在 /v1 之下。 */
export const LOCAL_GATEWAY_ROOT_URL = LOCAL_GATEWAY_BASE_URL.replace(/\/v1\/?$/, "");

function syncableCapability(name: string): ModelCapability | null {
    const capability = guessCapability(name);
    return capability === "image" || capability === "video" || capability === "audio" ? capability : null;
}

/** 本地模式下自动从网关同步模型；网关新增/删除工作流后无需手动刷新渠道。 */
export function useLocalGatewaySync() {
    useEffect(() => {
        if (!LOCAL_ONLY) return;
        let stopped = false;
        let timer: number | undefined;

        const sync = async () => {
            if (timer) {
                window.clearTimeout(timer);
                timer = undefined;
            }
            try {
                const controller = new AbortController();
                const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
                const response = await fetch(`${LOCAL_GATEWAY_BASE_URL.replace(/\/+$/, "")}/models`, {
                    cache: "no-store",
                    signal: controller.signal,
                });
                window.clearTimeout(timeout);
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                markGatewayUp();
                const payload = (await response.json()) as {
                    data?: Array<{
                        id?: string;
                        metadata?: { type?: string; workflowId?: string; label?: string; baseModel?: string; baseModelLabel?: string; imageInputs?: number; variantModes?: string[]; variantLabels?: Record<string, string>; variantDescriptions?: Record<string, string>; defaultMode?: string; resolutionTiers?: Array<{ label?: string; pixels?: number; anchor?: string; seconds?: string }>; defaultTier?: string; moss?: MossModelMeta };
                    }>;
                };
                const synced = (payload.data || [])
                    .map((item) => {
                        const name = String(item.id || "").trim();
                        const meta = item.metadata || {};
                        const capability = meta.type === "image" || meta.type === "video" ? meta.type : syncableCapability(name);
                        return {
                            name,
                            capability,
                            label: meta.label?.trim() || undefined,
                            workflowId: meta.workflowId?.trim() || undefined,
                            baseModel: meta.baseModel?.trim() || undefined,
                            baseModelLabel: meta.baseModelLabel?.trim() || undefined,
                            imageInputs: typeof meta.imageInputs === "number" ? meta.imageInputs : undefined,
                            variantModes: Array.isArray(meta.variantModes) ? meta.variantModes.map(String) : undefined,
                            variantLabels: meta.variantLabels && typeof meta.variantLabels === "object" ? meta.variantLabels : undefined,
                            variantDescriptions: meta.variantDescriptions && typeof meta.variantDescriptions === "object" ? meta.variantDescriptions : undefined,
                            defaultMode: meta.defaultMode?.trim() || undefined,
                            resolutionTiers: Array.isArray(meta.resolutionTiers) && meta.resolutionTiers.length ? meta.resolutionTiers : undefined,
                            defaultTier: meta.defaultTier?.trim() || undefined,
                            moss: meta.moss && typeof meta.moss === "object" ? meta.moss : undefined,
                        };
                    })
                    .filter((model) => Boolean(model.name) && Boolean(model.capability));
                const localAudioModels = LOCAL_GATEWAY_MODELS.filter((model) => model.capability === "audio").map((model) => ({ name: model.name, capability: "audio" as ModelCapability, label: model.label }));
                const withLocalAudio = [...synced.filter((model) => model.capability !== "audio" && !localAudioModels.some((local) => local.name === model.name)), ...localAudioModels];
                if (synced.length) {
                    const state = useConfigStore.getState();
                    const config = state.config;
                    const channel = config.channels.find((item) => isLocalGatewayUrl(item.baseUrl)) || config.channels[0];
                    if (channel) {
                        const nextModels = withLocalAudio.map((model) => {
                            const previous = channel.models.find((item) => item.name === model.name);
                            return { ...model, capability: previous?.capability || (model.capability as ModelCapability) };
                        });
                        const signature = (
                            models: Array<{ name: string; capability: string; label?: string; workflowId?: string; baseModel?: string; baseModelLabel?: string; imageInputs?: number; variantModes?: string[]; variantLabels?: Record<string, string>; variantDescriptions?: Record<string, string>; defaultMode?: string; resolutionTiers?: Array<{ label?: string; pixels?: number; anchor?: string; seconds?: string }>; defaultTier?: string; moss?: MossModelMeta }>,
                        ) => JSON.stringify(models.map((model) => [model.name, model.capability, model.label || "", model.workflowId || "", model.baseModel || "", model.baseModelLabel || "", model.imageInputs ?? -1, model.variantModes || [], model.variantLabels || {}, model.variantDescriptions || {}, model.defaultMode || "", model.resolutionTiers || [], model.defaultTier || "", model.moss || {}]));
                        if (signature(channel.models) !== signature(nextModels)) {
                            // 网关换端口后，浏览器里保存的旧 baseUrl 必须自动跟到运行时地址，否则会一直 Failed to fetch。
                            const channels = config.channels.map((item) =>
                                item.id === channel.id ? { ...item, apiKey: item.apiKey || "local", baseUrl: LOCAL_GATEWAY_BASE_URL, models: nextModels } : item,
                            );
                            const imageOptions = channels.flatMap((item) =>
                                item.models.filter((model) => model.capability === "image").map((model) => encodeChannelModel(item.id, model.name)),
                            );
                            const videoOptions = channels.flatMap((item) =>
                                item.models.filter((model) => model.capability === "video").map((model) => encodeChannelModel(item.id, model.name)),
                            );
                            const pick = (current: string, options: string[]) => (options.includes(current) ? current : options[0] || "");
                            const pickImage = (current: string) => {
                                if (imageOptions.includes(current)) return current;
                                if (String(current).endsWith("::image-krea2-aesthetics")) {
                                    const turbo = imageOptions.find((option) => option.endsWith("::image-krea2-turbo"));
                                    if (turbo) return turbo;
                                }
                                return pick(current, imageOptions);
                            };
                            useConfigStore.setState({
                                config: {
                                    ...config,
                                    channels,
                                    models: modelOptionsFromChannels(channels),
                                    imageModel: pickImage(config.imageModel),
                                    videoModel: pick(config.videoModel, videoOptions),
                                    model: pickImage(config.model),
                                    baseUrl: LOCAL_GATEWAY_BASE_URL,
                                    apiKey: channel.apiKey || "local",
                                },
                            });
                        }
                    }
                } else {
                    const state = useConfigStore.getState();
                    const config = state.config;
                    const channel = config.channels.find((item) => isLocalGatewayUrl(item.baseUrl)) || config.channels[0];
                    if (channel && channel.models.length) {
                        const channels = config.channels.map((item) =>
                            item.id === channel.id ? { ...item, apiKey: item.apiKey || "local", baseUrl: LOCAL_GATEWAY_BASE_URL, models: [] } : item,
                        );
                        useConfigStore.setState({
                            config: {
                                ...config,
                                channels,
                                models: modelOptionsFromChannels(channels),
                                imageModel: "",
                                videoModel: "",
                                model: "",
                                baseUrl: LOCAL_GATEWAY_BASE_URL,
                                apiKey: channel.apiKey || "local",
                            },
                        });
                    }
                }
            } catch (error) {
                // 网关还没起来时静默重试，画布保持可用；断线状态由统一横幅提示。
                noteGatewayError(error, `${LOCAL_GATEWAY_BASE_URL.replace(/\/+$/, "")}/models`);
            }
            if (!stopped) timer = window.setTimeout(sync, SYNC_INTERVAL_MS);
        };

        void sync();
        const refresh = () => void sync();
        window.addEventListener("local-gateway-refresh-models", refresh);
        // 源文件自动同步的 SSE：只带条目 id，收到后重新拉该条目 summary 并更新本地 store。
        const eventsUrl = `${LOCAL_GATEWAY_BASE_URL.replace(/\/+$/, "").replace(/\/v1$/, "")}/api/models/events`;
        const source = typeof EventSource === "undefined" ? null : new EventSource(eventsUrl);
        const onModelEvent = (event: MessageEvent) => {
            try {
                const payload = JSON.parse(String(event.data || "{}")) as { reason?: string; freeWorkflowId?: string };
                if (payload.reason !== "free-workflow-sync" || !payload.freeWorkflowId) return;
                void fetchFreeWorkflow(useConfigStore.getState().config, payload.freeWorkflowId)
                    .then((summary) => {
                        const store = useCustomWorkflowStore.getState();
                        const workflow = store.workflows.find((item) => item.freeId === summary.id);
                        if (workflow) store.applySourceUpdate(workflow.id, summary);
                    })
                    .catch(() => undefined);
            } catch {
                // 忽略非 JSON 心跳/事件。
            }
        };
        source?.addEventListener("models", onModelEvent);
        return () => {
            stopped = true;
            window.removeEventListener("local-gateway-refresh-models", refresh);
            source?.removeEventListener("models", onModelEvent);
            source?.close();
            if (timer) window.clearTimeout(timer);
        };
    }, []);
}

/** 网关侧的 ComfyUI 状态：用来区分“ComfyUI 没跑”和“连上了但没有工作流”。 */
export type ComfyUIStatusPhase = "loading" | "ready" | "offline" | "no-workflow" | "unknown";

export type ComfyUIStatus = {
    phase: ComfyUIStatusPhase;
    reachable: boolean | null;
    total: number | null;
    restartAvailable: boolean;
};

const UNKNOWN_COMFYUI_STATUS: ComfyUIStatus = { phase: "unknown", reachable: null, total: null, restartAvailable: false };

/** 由“ComfyUI 是否可达 + 网关发现的工作流数”推出状态；顶栏与空状态卡共用，避免两处逻辑漂移。 */
export function resolveComfyUIStatusPhase(reachable: boolean | null, total: number | null): ComfyUIStatusPhase {
    if (reachable === false) return "offline";
    if (reachable === true) return total === null ? "unknown" : total === 0 ? "no-workflow" : "ready";
    return "unknown";
}

/** 读取网关统计接口；取不到就按“未知”处理，不误报成 ComfyUI 未运行。 */
export async function fetchComfyUIStatus(): Promise<ComfyUIStatus> {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
        const response = await fetch(`${LOCAL_GATEWAY_ROOT_URL}/api/system/stats`, { cache: "no-store", signal: controller.signal });
        if (!response.ok) return UNKNOWN_COMFYUI_STATUS;
        const payload = (await response.json()) as { comfy?: { reachable?: unknown }; setup?: { counts?: { total?: unknown } }; restartAvailable?: unknown };
        const reachable = typeof payload.comfy?.reachable === "boolean" ? payload.comfy.reachable : null;
        const total = typeof payload.setup?.counts?.total === "number" ? payload.setup.counts.total : null;
        return { phase: resolveComfyUIStatusPhase(reachable, total), reachable, total, restartAvailable: payload.restartAvailable === true };
    } catch {
        return UNKNOWN_COMFYUI_STATUS;
    } finally {
        window.clearTimeout(timeout);
    }
}

/** 轮询网关统计接口：空状态卡与配置弹窗共用同一份 ComfyUI 状态。 */
export function useComfyUIStatus(pollMs = 10000, enabled = true) {
    const [status, setStatus] = useState<ComfyUIStatus>({ phase: "loading", reachable: null, total: null, restartAvailable: false });
    const refresh = useCallback(() => {
        void fetchComfyUIStatus().then(setStatus);
    }, []);
    useEffect(() => {
        if (!enabled) return;
        void fetchComfyUIStatus().then(setStatus);
        const timer = window.setInterval(() => {
            if (document.visibilityState !== "hidden") void fetchComfyUIStatus().then(setStatus);
        }, pollMs);
        return () => window.clearInterval(timer);
    }, [pollMs, enabled]);
    return { status, refresh };
}

/** 网关重启或工作流变更后，立刻重新同步一次模型列表。 */
export function refreshLocalGatewayModels() {
    window.dispatchEvent(new CustomEvent("local-gateway-refresh-models"));
}
