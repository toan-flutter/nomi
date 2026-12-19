import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import 'core/di/injection.dart';
import 'core/router/app_router.dart';
import 'features/authentication/presentation/bloc/auth_bloc.dart';
import 'features/authentication/presentation/bloc/auth_event.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  await configureDependencies();

  final authBloc = getIt<AuthBloc>();
  final appRouter = AppRouter(authBloc);

  authBloc.add(const AuthStartupRequested());

  runApp(
    NomiApp(
      authBloc: authBloc,
      appRouter: appRouter,
    ),
  );
}

class NomiApp extends StatefulWidget {
  const NomiApp({
    super.key,
    required this.authBloc,
    required this.appRouter,
  });

  final AuthBloc authBloc;
  final AppRouter appRouter;

  @override
  State<NomiApp> createState() => _NomiAppState();
}

class _NomiAppState extends State<NomiApp> {
  @override
  void dispose() {
    widget.appRouter.dispose();
    widget.authBloc.close();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return BlocProvider.value(
      value: widget.authBloc,
      child: MaterialApp.router(
        debugShowCheckedModeBanner: false,
        title: 'Nomi',
        routerConfig: widget.appRouter.router,
        theme: ThemeData(
          colorScheme: ColorScheme.fromSeed(
            seedColor: Colors.indigo,
          ),
          useMaterial3: true,
        ),
      ),
    );
  }
}