#!/usr/bin/env bash
# Publish raw reader bytes in a separate Git history. Never switch branches.
set -euo pipefail
export LC_ALL=C
shopt -s dotglob nullglob
die() { printf 'course-readers: %s\n' "$*" >&2; exit 1; }
[[ $# == 1 && -d $1 ]] || die 'expected one directory of standalone HTML readers'
: "${GITHUB_OUTPUT:?missing Actions output file}"
dir=$(realpath -e -- "$1")
[[ $dir == "$(realpath -es -- "$1")" ]] || die 'symlink in reader directory path'
ref=refs/heads/course-readers
required=(all real-functions real-functions-v1 complex-functions abstract-algebra differential-geometry numerical-analysis ordinary-differential-equations)
for slug in "${required[@]}"; do
  [[ -f "$dir/$slug.html" && ! -L "$dir/$slug.html" ]] || die "missing regular file: $slug.html"
done
files=("$dir"/*)
total=0
for file in "${files[@]}"; do
  name=${file##*/}
  [[ $name =~ ^[a-z0-9]+(-[a-z0-9]+)*\.html$ && -f $file && ! -L $file ]] ||
    die "unexpected entry: $name"
  bytes=$(stat -c %s -- "$file")
  ((bytes > 0 && bytes <= 90000000)) || die "invalid size: $name ($bytes bytes)"
  total=$((total + bytes))
  ((total <= 1000000000)) || die 'reader store exceeds 1 GB'
done

tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export GIT_INDEX_FILE="$tmp/index"
git read-tree --empty
for file in "${files[@]}"; do
  blob=$(git hash-object -w --no-filters -- "$file")
  git update-index --add --cacheinfo "100644,$blob,${file##*/}"
done
tree=$(git write-tree)

# An empty successful listing means the first publication. Transport errors abort.
remote=$(git ls-remote --refs origin "$ref")
parents=()
revision=
if [[ -n $remote ]]; then
  old=${remote%%$'\t'*}
  [[ $old =~ ^[0-9a-f]{40}$ && $remote == "$old"$'\t'"$ref" ]] || die 'unexpected remote ref'
  git fetch --no-tags --no-recurse-submodules --no-write-fetch-head --refmap= origin "$ref"
  previous=$(git rev-parse --verify "$old^{tree}")
  parents=(-p "$old")
  if [[ $tree == "$previous" ]]; then revision=$old; fi
fi
if [[ -z $revision ]]; then
  export GIT_AUTHOR_NAME='github-actions[bot]' GIT_AUTHOR_EMAIL='41898282+github-actions[bot]@users.noreply.github.com'
  export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"
  revision=$(git commit-tree "$tree" "${parents[@]}" -m "Publish ${#files[@]} offline course readers")
  [[ $revision =~ ^[0-9a-f]{40}$ ]] || die 'expected a SHA-1 commit ID'
  git push origin "$revision:$ref"
fi
published=$(git ls-remote --refs origin "$ref")
[[ $published == "$revision"$'\t'"$ref" ]] || die 'remote revision mismatch'
printf 'Verified %s at %s (%d files, %d bytes)\n' "$ref" "$revision" "${#files[@]}" "$total"
printf 'revision=%s\n' "$revision" >> "$GITHUB_OUTPUT"
