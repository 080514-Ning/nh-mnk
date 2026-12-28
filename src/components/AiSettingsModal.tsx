import React, { useEffect, useState } from 'react';
import { KeyRound, Sparkles, X } from 'lucide-react';
import {
  fetchAiConfig,
  saveAiConfig,
  type AiConfigState,
  type AiProvider,
} from '../services/localAssistant';

interface AiSettingsModalProps {
  open: boolean;
  lang: 'zh' | 'en';
  online: boolean;
  onClose: () => void;
  onSaved?: (cfg: AiConfigState) => void;
}

export const AiSettingsModal: React.FC<AiSettingsModalProps> = ({
  open,
  lang,
  online,
  onClose,
  onSaved,
}) => {
  const [provider, setProvider] = useState<AiProvider>('gemini');
  const [model, setModel] = useState('gemini-2.5-flash');
  const [baseUrl, setBaseUrl] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [hasStoredKey, setHasStoredKey] = useState(false);
  const [maskedKey, setMaskedKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setStatusMsg(null);
    setApiKeyInput('');
    if (!online) return;
    let active = true;
    fetchAiConfig().then((cfg) => {
      if (!active || !cfg) return;
      setProvider(cfg.provider);
      setModel(cfg.model);
      setBaseUrl(cfg.baseUrl);
      setHasStoredKey(cfg.hasApiKey);
      setMaskedKey(cfg.apiKeyMasked);
    });
    return () => {
      active = false;
    };
  }, [open, online]);

  if (!open) return null;

  const isZh = lang === 'zh';

  const handleProviderChange = (next: AiProvider) => {
    setProvider(next);
    if (next === 'gemini' && (!model || model.startsWith('deepseek') || model.startsWith('qwen'))) {
      setModel('gemini-2.5-flash');
    } else if (next === 'openai_compatible' && model === 'gemini-2.5-flash') {
      setModel('deepseek-chat');
    }
  };

  const handleSave = async (clearKey = false) => {
    if (!online) {
      setStatusMsg(
        isZh
          ? '当前为纯静态模式，无法写入本地配置文件；仍可使用离线医学词库。'
          : 'Static mode active; local config save requires the local Python assistant.'
      );
      return;
    }
    setSaving(true);
    setStatusMsg(null);
    try {
      const saved = await saveAiConfig({
        provider,
        model: model.trim() || 'gemini-2.5-flash',
        base_url: baseUrl.trim(),
        api_key: !clearKey && apiKeyInput.trim() ? apiKeyInput.trim() : undefined,
        clear_api_key: clearKey,
      });
      if (saved) {
        setHasStoredKey(saved.hasApiKey);
        setMaskedKey(saved.apiKeyMasked);
        setApiKeyInput('');
        setStatusMsg(isZh ? '已安全保存至本地 server/ai_config.json' : 'Saved locally to server/ai_config.json');
        onSaved?.(saved);
      } else {
        setStatusMsg(isZh ? '保存失败，请检查本地助手连接。' : 'Save failed; check local assistant.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <Sparkles size={15} style={{ color: 'var(--accent-pine)' }} />
            <h3 className="modal-title">
              {isZh ? 'AI 划词解释设置（本地直连）' : 'AI Term Explainer Settings'}
            </h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={14} />
          </button>
        </div>

        <p className="modal-desc">
          {isZh
            ? '密钥仅保存在本机 server/ai_config.json（已加入 .gitignore），绝不上传第三方服务器；未配置密钥时自动使用内置离线医学词库秒级解答。'
            : 'API keys are stored strictly on your machine in server/ai_config.json (.gitignored). Without a key, the built-in offline medical glossary answers instantly.'}
        </p>

        <div className="modal-field">
          <label className="modal-label">{isZh ? '服务提供方' : 'Provider'}</label>
          <div className="posture-segment">
            <button
              type="button"
              className={`posture-btn ${provider === 'gemini' ? 'active' : ''}`}
              onClick={() => handleProviderChange('gemini')}
            >
              {isZh ? 'Google Gemini' : 'Gemini API'}
            </button>
            <button
              type="button"
              className={`posture-btn ${provider === 'openai_compatible' ? 'active' : ''}`}
              onClick={() => handleProviderChange('openai_compatible')}
            >
              {isZh ? 'OpenAI 兼容' : 'OpenAI-Compat'}
            </button>
            <button
              type="button"
              className={`posture-btn ${provider === 'offline' ? 'active' : ''}`}
              onClick={() => handleProviderChange('offline')}
            >
              {isZh ? '仅离线词库' : 'Offline Only'}
            </button>
          </div>
        </div>

        {provider !== 'offline' && (
          <>
            <div className="modal-field">
              <label className="modal-label">{isZh ? '模型名称' : 'Model'}</label>
              <input
                type="text"
                className="modal-input"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder={provider === 'gemini' ? 'gemini-2.5-flash' : 'deepseek-chat / qwen2.5'}
              />
            </div>

            {provider === 'openai_compatible' && (
              <div className="modal-field">
                <label className="modal-label">
                  {isZh ? 'Base URL（硅基流动 / DeepSeek / 本地 Ollama）' : 'Base URL (OpenAI-compatible / Ollama)'}
                </label>
                <input
                  type="text"
                  className="modal-input"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://api.deepseek.com/v1 or http://127.0.0.1:11434/v1"
                />
              </div>
            )}

            <div className="modal-field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="modal-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <KeyRound size={12} />
                  <span>API Key</span>
                </label>
                {hasStoredKey && (
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent-pine)' }}>
                    {isZh ? `已保存: ${maskedKey}` : `Saved: ${maskedKey}`}
                  </span>
                )}
              </div>
              <input
                type="password"
                className="modal-input"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder={
                  hasStoredKey
                    ? isZh
                      ? '留空则保留现有密钥，输入新密钥将覆盖'
                      : 'Leave blank to keep existing key'
                    : isZh
                      ? '粘贴 API Key（如 AIza... 或 sk-...）'
                      : 'Paste API Key (e.g. AIza... or sk-...)'
                }
              />
            </div>
          </>
        )}

        {statusMsg && <div className="modal-status">{statusMsg}</div>}

        <div className="modal-actions">
          {hasStoredKey && (
            <button
              type="button"
              className="mini-link-btn danger"
              disabled={saving}
              onClick={() => handleSave(true)}
            >
              {isZh ? '清除已存密钥' : 'Clear Key'}
            </button>
          )}
          <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
            <button type="button" className="icon-btn" onClick={onClose}>
              {isZh ? '关闭' : 'Close'}
            </button>
            <button
              type="button"
              className="primary-btn"
              disabled={saving}
              onClick={() => handleSave(false)}
            >
              {saving ? (isZh ? '保存中...' : 'Saving...') : isZh ? '保存配置' : 'Save Config'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
