import 'package:flutter/material.dart';
import 'package:user/core/router/app_router.dart';

// Application entry point.
void main() {
  runApp(const MainApp());
}

// Root widget of the application.
class MainApp extends StatelessWidget {
  const MainApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      debugShowCheckedModeBanner: false,

      // Uses GoRouter for application navigation.
      routerConfig: AppRouter.router,
    );
  }
}
