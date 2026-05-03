# 🛒 APNA MART - Development Prompt Guide

## Project Overview
Apna Mart is a grocery delivery app with Flutter mobile and Angular web versions.

## Technology Stack
apna-mart/ ├── flutter_app/ # Flutter Mobile App │ ├── lib/ │ │ ├── main.dart │ │ ├── screens/ │ │ │ ├── splash_screen.dart │ │ │ ├── onboarding_screen.dart │ │ │ ├── home_screen.dart │ │ │ ├── product_detail_screen.dart │ │ │ └── auth/ │ │ │ ├── login_screen.dart │ │ │ ├── signup_screen.dart │ │ │ └── otp_screen.dart │ │ └── models/ │ │ └── product.dart │ └── pubspec.yaml │ ├── web_app/ # Angular Web App │ ├── index.html │ ├── styles.css │ ├── app.js │ ├── assets/ │ │ └── images/ │ └── package.json │ └── .vscode/ # VS Code Configuration ├── settings.json ├── extensions.json ├── launch.json └── apna-mart-prompt.md

## Common Commands

### Flutter Development
```bash
# Navigate to Flutter app
cd flutter_app

# Get dependencies
flutter pub get

# Run app
flutter run

# Build APK
flutter build apk

# Build iOS
flutter build ios
```

### Web Development
```bash
# Navigate to web app
cd web_app

# Start local server
python -m http.server 8000

# Or using Node
npm install
npm start
```

## Debugging Tips

### Flutter Debugging
- Press 'r' in terminal: Hot reload
- Press 'R' in terminal: Hot restart
- Use DevTools: flutter pub global run devtools

### Web Debugging
- Use Chrome DevTools (F12)
- Check Network tab for API calls
- Use Angular DevTools extension

## Color Scheme
- Primary Green: #2E8B57
- Dark Green: #1a5a3f
- Light Gray: #F5F5F5
- Text Dark: #333333
- Text Light: #999999

## API Endpoints (Ready to integrate)

POST   /api/auth/login
POST   /api/auth/signup
POST   /api/auth/verify-otp
GET    /api/products
GET    /api/products/:id
POST   /api/cart
GET    /api/cart
DELETE /api/cart/:id
POST   /api/orders

## Testing Credentials
Phone: +8801712345678
Password: Test@123
OTP: 1234

## Performance Tips
- Use lazy loading for product lists
- Cache product images
- Minimize API calls
- Use state management (Provider/Redux)
- Implement pagination

## Next Steps
✅ Set up backend API
✅ Integrate payment gateway (Razorpay/Stripe)
✅ Add Firebase Authentication
✅ Implement real-time notifications
✅ Add Order tracking
✅ Deploy to Play Store & App Store

## Useful Resources
- Flutter Docs: https://flutter.dev/docs
- Angular Docs: https://angular.io/docs
- Material Design: https://material.io/design
- Dart Packages: https://pub.dev

Last Updated: 2026-04-19
Version: 1.0.0
