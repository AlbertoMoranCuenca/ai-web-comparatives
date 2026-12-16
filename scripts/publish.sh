#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
owner=AlbertoMoranCuenca
repo="$owner/ai-web-comparatives"
endpoint="repos/$repo/pages"
if [[ $(git branch --show-current) != main || -n $(git status --porcelain) ]]; then
  echo 'Publica desde main con los cambios guardados en Git.' >&2
  exit 1
fi
node tests/software-factory.test.mjs
login=$(gh api user --jq .login)
[[ "$login" == "$owner" ]] || { echo "Selecciona la cuenta $owner en gh." >&2; exit 1; }
if ! gh api "repos/$repo" --silent 2>/dev/null; then
  gh repo create "$repo" --public --description 'Comparativas de páginas web generadas con IA a partir del mismo prompt'
fi
[[ $(gh api "repos/$repo" --jq .visibility) == public ]] || { echo 'El repositorio existente no es público.' >&2; exit 1; }
if ! git remote get-url origin >/dev/null 2>&1; then
  git remote add origin "https://github.com/$repo.git"
fi
case "$(git remote get-url --push origin)" in
  "https://github.com/$repo"|"https://github.com/$repo.git"|"git@github.com:$repo.git") ;;
  *) echo 'El remoto origin apunta a otro repositorio.' >&2; exit 1 ;;
esac
git -c credential.https://github.com.helper= -c 'credential.https://github.com.helper=!gh auth git-credential' push -u origin main
method=POST
if gh api "$endpoint" --silent 2>/dev/null; then method=PUT; fi
gh api -X "$method" "$endpoint" -f build_type=legacy -f 'source[branch]=main' -f 'source[path]=/' --silent
url=$(gh api "$endpoint" --jq .html_url)
echo "GitHub Pages configurado en $url"
temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
page=projects/bancada/software-factory-opus/index.html
for attempt in {1..60}; do
  if curl -fsL --max-time 10 "$url" -o "$temp/index" && cmp -s "$temp/index" index.html &&
     curl -fsL --max-time 10 "${url%/}/$page" -o "$temp/opus" && cmp -s "$temp/opus" "$page"; then
    echo "Publicación verificada en $url"
    exit 0
  fi
  sleep 10
done
echo "No se pudo verificar el despliegue. Consulta https://github.com/$repo/actions" >&2
exit 1
