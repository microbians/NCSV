# Publishing NCSV Parser to NPM

## Pre-publication Checklist

- [ ] All tests passing (`node test.js`)
- [ ] Examples working (`node examples.js`)
- [ ] README.md complete
- [ ] package.json configured
- [ ] TypeScript definitions included
- [ ] License file added

## Steps to Publish

### 1. Create npm account (if needed)
```bash
npm adduser
```

### 2. Login to npm
```bash
npm login
```

### 3. Test package locally
```bash
# Create a test project
mkdir test-ncsv
cd test-ncsv
npm init -y

# Install locally
npm install ../path/to/ncsv-parser

# Test it works
node -e "const { NCSVParser } = require('ncsv-parser'); console.log('Works!');"
```

### 4. Update version (if needed)
```bash
npm version patch  # or minor, or major
```

### 5. Publish to npm
```bash
npm publish
```

### 6. Verify publication
```bash
npm view ncsv-parser
```

## Post-publication

### Update GitHub repository
```bash
git add .
git commit -m "Published v1.0.0 to npm"
git tag v1.0.0
git push origin main --tags
```

### Test installation from npm
```bash
npm install -g ncsv-parser
```

### Create GitHub Release
1. Go to GitHub repository
2. Click "Releases" → "Create new release"
3. Select the version tag
4. Add release notes
5. Publish release

## Version Management

- **Patch** (1.0.X): Bug fixes
- **Minor** (1.X.0): New features, backward compatible
- **Major** (X.0.0): Breaking changes

## Maintenance

### Update documentation
```bash
# Update README with new examples
# Update CHANGELOG.md
# Update API docs
```

### Monitor issues
- Check GitHub issues regularly
- Respond to npm package issues
- Update dependencies as needed

### Performance monitoring
- Track download statistics: `npm-stat ncsv-parser`
- Monitor bundle size
- Check for security vulnerabilities: `npm audit`

## Marketing & Community

### Announce the release
- [ ] Tweet about it
- [ ] Post on Reddit (r/javascript, r/node)
- [ ] Write a blog post
- [ ] Submit to JavaScript Weekly
- [ ] Add to awesome-nodejs list

### Example announcement:

```
🚀 Just released NCSV Parser for Node.js!

✅ 60% fewer tokens than JSON (save $$$ on LLM APIs)
✅ Supports nested objects & arrays
✅ Human-readable format
✅ Full TypeScript support
✅ Zero dependencies

Perfect for reducing token usage in ChatGPT/Claude/LLM applications!

npm install ncsv-parser

GitHub: https://github.com/yourusername/ncsv-parser
```

## Support

### Common issues and solutions

**Issue**: Package not found after publishing
**Solution**: Wait 1-2 minutes for npm registry to update

**Issue**: TypeScript types not working
**Solution**: Ensure `ncsv.d.ts` is included in `files` array in package.json

**Issue**: Module not found errors
**Solution**: Check `main` field in package.json points to correct file

## License

Ensure LICENSE file contains:

```
MIT License

Copyright (c) 2024 [Your Name]

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
