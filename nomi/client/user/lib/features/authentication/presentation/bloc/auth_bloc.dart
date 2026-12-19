import 'package:flutter_bloc/flutter_bloc.dart';

import 'package:user/features/authentication/domain/usecases/register_with_email_usecase.dart';
import 'package:user/features/authentication/presentation/bloc/auth_event.dart';
import 'package:user/features/authentication/presentation/bloc/auth_state.dart';

// Handles authentication events and manages authentication states.
class AuthBloc extends Bloc<AuthEvent, AuthState> {
  final RegisterWithEmailUseCase registerWithEmailUseCase;

  AuthBloc({
    required this.registerWithEmailUseCase,
  }) : super(const AuthInitial()) {
    // Listen for registration requests.
    on<RegisterSubmitted>(_onRegisterSubmitted);
  }

  // Processes the registration request.
  Future<void> _onRegisterSubmitted(
    RegisterSubmitted event,
    Emitter<AuthState> emit,
  ) async {
    // Emit loading state while registration is processing.
    emit(const AuthLoading(
      action: AuthAction.register,
    ));

    try {
      await registerWithEmailUseCase(
        username: event.username,
        email: event.email,
        password: event.password,
      );

      // Emit success state after registration completes.
      emit(const AuthSuccess(
        action: AuthAction.register,
        message: 'Registration successful.',
      ));
    } catch (error) {
      // Emit failure state if registration encounters an error.
      emit(AuthFailure(
        action: AuthAction.register,
        message: error.toString(),
      ));
    }
  }
}