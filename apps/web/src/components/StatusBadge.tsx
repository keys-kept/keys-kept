import { useEffect, useState } from 'react';
import type { SyncStatus } from '@vault/core';
import { ko } from '../i18n/ko';
import { regrantFolder } from '../app/folderSync';
import { relTime } from '../app/util';
import { useApp } from '../app/store';
import { tooLargeNotice, type TooLargeNotice } from '../app/syncNotice';
import { AlertIcon } from './Icons';

/** 다시 연결: 로그인 창·권한 창은 사용자가 누를 때만 연다 (팝업 차단도 피한다) */
async function reconnect(): Promise<void> {
  const { app } = useApp.getState();
  if (app.backendKind === 'folder') await regrantFolder();
  else await app.driveAuth?.reconnect();
  await app.session.sync();
}

/** 크기 초과 항목을 그 프로젝트의 키 탭에서 연다 (CommandPalette의 openItem과 같은 길) */
function openTooLarge(open: NonNullable<TooLargeNotice['open']>): void {
  const st = useApp.getState();
  if (st.screen !== 'main') st.setScreen('main');
  if (st.filter.kind !== 'project' || st.filter.project !== open.project) st.setFilter({ kind: 'project', project: open.project });
  st.setProjectTab('keys');
  st.select(open.id);
}

/**
 * 상태는 항상 색 + 형태(점) + 텍스트 (DESIGN.md).
 * 동기화가 멈추면(로그인 만료, 폴더 권한, 오류) 무엇이 안전한지와 누를 단추 하나를 보여 준다 (DESIGN.md 검수 기준).
 * compact: 모바일 상단 바처럼 좁은 곳. 단추만 보인다.
 */
export function StatusBadge({ status, local, compact = false }: { status: SyncStatus; local: boolean; compact?: boolean }) {
  const [, tick] = useState(0);
  const [busy, setBusy] = useState(false);
  const notes = useApp((s) => s.notes);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 30_000);
    return () => clearInterval(t);
  }, []);
  if (local) return <span className="badge muted">{ko.sync.localOnly}</span>;
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } catch {
      /* 창을 닫았으면 그대로 */
    } finally {
      setBusy(false);
    }
  };
  const folder = useApp.getState().app.backendKind === 'folder';
  const stopped = (why: string, pending: number, label: string, fn: () => Promise<void>) =>
    compact ? (
      <button type="button" className="badge warn badge-action" title={`${why} ${ko.sync.safe(pending)}`} disabled={busy} onClick={() => void run(fn)}>
        {label}
      </button>
    ) : (
      <div className="sync-stopped" role="status">
        <span className="sync-stopped-title">
          <AlertIcon />
          {ko.sync.stopped}
        </span>
        <p>
          {why} {ko.sync.safe(pending)}
        </p>
        <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => void run(fn)}>
          {label}
        </button>
      </div>
    );
  const tooLarge = (big: TooLargeNotice) =>
    compact ? (
      big.open ? (
        <button type="button" className="badge warn badge-action" title={`${big.why} ${big.fix}`} onClick={() => openTooLarge(big.open!)}>
          {big.short}
        </button>
      ) : (
        <span className="badge danger" title={`${big.why} ${big.fix}`}>{big.short}</span>
      )
    ) : (
      <div className="sync-stopped" role="status">
        <span className="sync-stopped-title">
          <AlertIcon />
          {ko.sync.stopped}
        </span>
        <p>
          {big.why} {big.fix}
        </p>
        {big.open && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => openTooLarge(big.open!)}>
            {ko.sync.openToShorten}
          </button>
        )}
      </div>
    );
  switch (status.state) {
    case 'synced':
      return <span className="badge ok">{ko.sync.synced(status.at ? relTime(status.at) : ko.time.justNow)}</span>;
    case 'syncing':
      return <span className="badge ok busy">{ko.sync.syncing}</span>;
    case 'offline':
      return <span className="badge warn">{ko.sync.offline(status.pending)}</span>;
    case 'auth':
      return stopped(folder ? ko.sync.stoppedWhy.folder : ko.sync.stoppedWhy.drive, status.pending, folder ? ko.sync.reconnectFolder : ko.sync.reconnect, reconnect);
    case 'conflict':
      return <span className="badge danger">{ko.sync.conflicts(status.count)}</span>;
    case 'error': {
      // 크기 초과는 재시도로 풀리지 않는다: 어느 항목인지와 줄이는 방법, 그 항목 열기
      const big = tooLargeNotice(status, notes);
      if (big) return tooLarge(big);
      return compact ? (
        <span className="badge danger" title={status.message}>{ko.sync.error}</span>
      ) : (
        stopped(ko.sync.stoppedWhy.error, 0, ko.common.retry, async () => {
          await useApp.getState().app.session.sync();
        })
      );
    }
  }
}
