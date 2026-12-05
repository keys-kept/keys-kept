#!/bin/sh
# 루프 기록 속 "2026-12-06" 날짜와, 그 기록을 넣은 커밋의 실제 커밋 시각을 나란히 본다.
echo "== LOG 줄 (번호:날짜) =="
grep -n "^2026-12-06" .loop/LOG.md | cut -c1-24
echo "== DECISIONS 줄 =="
grep -n "2026-12-06" .loop/DECISIONS.md | cut -c1-60
echo "== eval 파일 =="
ls .loop/eval | grep 2026-12-06
echo "== 그 파일들을 처음 넣은 커밋의 실제 시각 =="
for f in .loop/eval/2026-12-06-too-large-ui.md .loop/eval/2026-12-06-too-large-ui-1.md; do
  git log --diff-filter=A --format="%h %ad %s" --date=iso -- "$f"
done
echo "== LOG에 2026-12-06 줄을 더한 커밋들의 실제 시각 =="
git log -G"^2026-12-06" --format="%h %ad %s" --date=iso -- .loop/LOG.md | cut -c1-110
echo "== 지금 =="
date '+%Y-%m-%d %H:%M %z'
