import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SignatureExperienceDynamic from './SignatureExperienceDynamic';
import { detectSignatureQuality } from './signatureQuality';

vi.mock('./signatureQuality', () => ({
  prefersStaticSignature: () => true,
  detectSignatureQuality: vi.fn(() => 'low'),
}));

vi.mock('next/dynamic', () => ({
  default: () =>
    function FakeScene({
      onReady,
      onFailure,
    }: {
      onReady: () => void;
      onFailure: () => void;
    }) {
      return (
        <div data-testid="scene">
          <button onClick={onReady}>ready</button>
          <button onClick={onFailure}>fail</button>
        </div>
      );
    },
}));

describe('on-demand portfolio intro', () => {
  beforeEach(() => {
    vi.stubGlobal('WebGLRenderingContext', class {});
    vi.stubGlobal('WebGL2RenderingContext', class {});
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(
          private readonly callback: (
            entries: { isIntersecting: boolean }[],
          ) => void,
        ) {}
        observe() {
          this.callback([{ isIntersecting: true }]);
        }
        disconnect() {}
      },
    );
    vi.stubGlobal('requestIdleCallback', (fn: () => void) =>
      window.setTimeout(fn, 0),
    );
    vi.stubGlobal('cancelIdleCallback', window.clearTimeout);
    Object.defineProperties(HTMLDialogElement.prototype, {
      showModal: {
        configurable: true,
        value(this: HTMLDialogElement) {
          this.open = true;
        },
      },
      close: {
        configurable: true,
        value(this: HTMLDialogElement) {
          this.open = false;
        },
      },
    });
  });
  afterEach(() => {
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('serves a readable card and waits for explicit intent on low quality devices', async () => {
    const html = renderToStaticMarkup(<SignatureExperienceDynamic />);
    expect(html).toContain('이우진');
    expect(html).toContain('data-intro-state="hero"');
    render(<SignatureExperienceDynamic />);
    const trigger = await screen.findByRole('button', { name: '인트로 보기' });
    expect(screen.queryByTestId('scene')).toBeNull();
    expect(detectSignatureQuality).not.toHaveBeenCalled();
    fireEvent.click(trigger);
    expect(screen.getByRole('dialog')).toBeVisible();
    await screen.findByTestId('scene');
    fireEvent.click(screen.getByRole('button', { name: '인트로 닫기' }));
    fireEvent.click(screen.getByText('ready'));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByLabelText('nijoow 시그니처 로고')).toHaveAttribute(
      'data-intro-state',
      'hero',
    );
    expect(screen.getByLabelText('파티클 흩기')).toBeEnabled();
  });
  it('dismisses the modal on cancel and removes controls if the scene fails', async () => {
    render(<SignatureExperienceDynamic />);
    const trigger = await screen.findByRole('button', { name: '인트로 보기' });
    fireEvent.click(trigger);
    fireEvent(
      screen.getByRole('dialog'),
      new Event('cancel', { cancelable: true }),
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(trigger);
    fireEvent.click(await screen.findByText('fail'));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.queryByText('인트로 보기')).toBeNull();
    expect(screen.getByText(/이우진/)).toBeVisible();
  });
});
