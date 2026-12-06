set -e

KEY=~/Documents/JCloud/household-key.pem   # 내 키 파일 위치
HOST=ubuntu@s.jedutools.io
PORT=12217

# Firebase 설정이 없으면 배포된 앱에서 로그인이 안 되므로 멈춘다
if [ ! -f .env ]; then
  echo "❌ .env 파일이 없어요. 프로젝트 폴더에 .env를 넣고 다시 실행하세요."
  exit 1
fi

echo "🔨 빌드 중..."
npm run build

echo "📦 서버로 복사 중..."
scp -i "$KEY" -P "$PORT" -r dist "$HOST":~/

echo "🚚 nginx 폴더에 넣는 중..."
ssh -i "$KEY" -p "$PORT" "$HOST" \
  'sudo rm -rf /var/www/html/* && sudo cp -r ~/dist/* /var/www/html/ && rm -rf ~/dist'

echo "✅ 배포 완료: http://s.jedutools.io:52217"