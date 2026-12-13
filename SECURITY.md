# Security Policy

**Developed by: Wisdom Greatness**  
**Version: 1.0.0**  
**Last Updated: 2024**

## 🔒 Security Features Implemented

### 1. HTTP Security Headers
- **X-Frame-Options**: Prevents clickjacking attacks
- **X-Content-Type-Options**: Prevents MIME sniffing
- **X-XSS-Protection**: Enables browser XSS protection
- **Strict-Transport-Security**: Enforces HTTPS
- **Content-Security-Policy**: Prevents XSS and injection attacks
- **Referrer-Policy**: Controls referrer information
- **Permissions-Policy**: Disables unnecessary browser features

### 2. Input Sanitization
All user inputs are sanitized to prevent:
- **XSS (Cross-Site Scripting)**: HTML tags and scripts removed
- **SQL Injection**: Not applicable (no database, client-side only)
- **Path Traversal**: Curriculum selectors validated against whitelist
- **Command Injection**: All inputs are type-checked and bounded

### 3. Data Privacy
- **No Server Storage**: All calculations happen in browser
- **No External API Calls**: No data sent to third parties
- **No Cookies**: No tracking or session management
- **No Analytics**: No user behavior tracking
- **LocalStorage Only**: User data stays on their device

### 4. Client-Side Protection
- **Rate Limiting**: Prevents calculation abuse
- **Input Validation**: All inputs bounded and type-checked
- **Error Sanitization**: No sensitive data in error messages
- **Maximum Lengths**: Prevents buffer overflow attempts

### 5. Code Protection
- **Developer Credit**: Visible in source code and console
- **Copyright Notice**: © Wisdom Greatness
- **Security Warnings**: Console messages warn against tampering

## 🛡️ What Data is Processed

### Client-Side Only (Never Sent Anywhere)
- Student marks (CIE/SEE/Internal exams)
- Grade selections
- Subject selections
- CGPA/SGPA calculations
- Target grades and predictions

### No Sensitive Data
- No personal information collected
- No authentication required
- No user accounts or passwords
- No payment information
- No location tracking

## 🚨 Reporting Security Issues

If you discover a security vulnerability:

1. **DO NOT** create a public GitHub issue
2. **DO** contact the developer directly
3. Provide detailed description of the vulnerability
4. Include steps to reproduce (if applicable)

## ⚠️ Security Warnings

### For Users
- Use HTTPS only (http:// is insecure)
- Keep your browser updated
- Don't share your device with untrusted users
- Clear browser data after use on shared computers

### For Developers
- Do not modify security headers
- Do not remove input sanitization
- Do not add external API calls without review
- Do not store sensitive data
- Do not remove rate limiting

## 🔐 Technical Security Measures

### Input Sanitization Functions
```typescript
- sanitizeString(): Removes HTML, scripts, event handlers
- sanitizeNumber(): Bounds numeric inputs
- sanitizeGrade(): Validates against whitelist
- sanitizeSubjectCode(): Alphanumeric only
- validateCurriculumSelector(): Path traversal prevention
```

### Security Headers (Next.js)
```typescript
- X-Frame-Options: SAMEORIGIN
- X-Content-Type-Options: nosniff
- X-XSS-Protection: 1; mode=block
- Content-Security-Policy: Restrictive policy
- Referrer-Policy: strict-origin-when-cross-origin
```

### Rate Limiting
- 100 requests per minute per user
- Prevents calculation abuse
- Resets after 60 seconds

## 📋 Security Checklist

### Deployment Security
- [ ] Deploy with HTTPS only
- [ ] Enable all security headers
- [ ] Test XSS protection
- [ ] Verify no data leakage
- [ ] Check console for warnings
- [ ] Validate input sanitization
- [ ] Test rate limiting

### Code Security
- [ ] All inputs sanitized
- [ ] No sensitive data in frontend
- [ ] No hardcoded secrets
- [ ] No external API calls
- [ ] Error messages sanitized
- [ ] Developer credit intact

## 🏆 Security Credits

**Primary Developer**: Wisdom Greatness  
**Security Implementation**: v1.0.0  
**Framework**: Next.js 15 (React 19)  
**TypeScript**: Strict mode enabled

## 📄 License & Copyright

© 2024 Wisdom Greatness. All Rights Reserved.

Unauthorized copying, modification, or distribution of this software 
is strictly prohibited without explicit permission.

## 🔄 Security Updates

This document and security measures will be updated as new threats 
are identified or new security features are implemented.

**Last Security Audit**: 2024  
**Next Scheduled Review**: Ongoing

---

**Remember**: Security is not a feature, it's a requirement.

Developed with ❤️ by **Wisdom Greatness**
