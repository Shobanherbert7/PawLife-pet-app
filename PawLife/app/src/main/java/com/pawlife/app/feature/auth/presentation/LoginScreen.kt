package com.pawlife.app.feature.auth.presentation

import android.app.Activity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Pets
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.google.android.gms.auth.api.signin.GoogleSignIn
import com.google.android.gms.auth.api.signin.GoogleSignInOptions
import com.google.android.gms.common.api.ApiException
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.OAuthProvider
import com.pawlife.app.R
import com.pawlife.app.presentation.theme.*

@Composable
fun LoginScreen(
    onLoginSuccess: (hasProfile: Boolean) -> Unit,
    viewModel: AuthViewModel = hiltViewModel()
) {
    val authState by viewModel.authState.collectAsState()
    val context = LocalContext.current

    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var passwordVisible by remember { mutableStateOf(false) }
    var isSignUp by remember { mutableStateOf(false) }

    LaunchedEffect(authState) {
        if (authState is AuthState.Success) {
            val hasProfile = (authState as AuthState.Success).hasProfile
            onLoginSuccess(hasProfile)
        }
    }

    val gso = remember {
        GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
            .requestIdToken(context.getString(R.string.default_web_client_id))
            .requestEmail()
            .build()
    }
    val googleSignInClient = remember {
        GoogleSignIn.getClient(context, gso)
    }

    val launcher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult()
    ) { result ->
        val task = GoogleSignIn.getSignedInAccountFromIntent(result.data)
        try {
            val account = task.getResult(ApiException::class.java)
            viewModel.handleGoogleSignInResult(account?.idToken)
        } catch (e: ApiException) {
            if (e.statusCode == 10) {
                val activity = context as? Activity
                if (activity != null) {
                    viewModel.setAuthLoading()
                    val firebaseAuth = FirebaseAuth.getInstance()
                    val provider = OAuthProvider.newBuilder("google.com")
                        .addCustomParameter("prompt", "select_account")
                        .build()
                    val pending = firebaseAuth.pendingAuthResult
                    if (pending != null) {
                        pending
                            .addOnSuccessListener { res -> viewModel.completeOAuthSignIn(res.user) }
                            .addOnFailureListener { err ->
                                viewModel.setAuthError(err.localizedMessage ?: "Google Sign-In failed.")
                            }
                    } else {
                        firebaseAuth.startActivityForSignInWithProvider(activity, provider)
                            .addOnSuccessListener { res -> viewModel.completeOAuthSignIn(res.user) }
                            .addOnFailureListener { err ->
                                viewModel.setAuthError(err.localizedMessage ?: "Google Sign-In cancelled or failed.")
                            }
                    }
                    return@rememberLauncherForActivityResult
                }
            }
            val message = when (e.statusCode) {
                12501 -> "Google Sign-In was cancelled."
                10 -> "Google Sign-In configuration mismatch (SHA-1 missing in Firebase Console)."
                7 -> "Network error during Google Sign-In. Check your connection."
                else -> "Google Sign-In failed (code ${e.statusCode})."
            }
            viewModel.handleGoogleSignInResult(null, message)
        } catch (_: Exception) {
            val msg = if (result.resultCode != Activity.RESULT_OK) {
                "Google Sign-In was cancelled."
            } else {
                "Unable to complete Google Sign-In."
            }
            viewModel.handleGoogleSignInResult(null, msg)
        }
    }

    LaunchedEffect(Unit) {
        val pending = FirebaseAuth.getInstance().pendingAuthResult
        if (pending != null) {
            viewModel.setAuthLoading()
            pending
                .addOnSuccessListener { res -> viewModel.completeOAuthSignIn(res.user) }
                .addOnFailureListener { err ->
                    viewModel.setAuthError(err.localizedMessage ?: "Google Sign-In failed.")
                }
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    colors = listOf(Color(0xFF061A17), BackgroundDark)
                )
            )
            .systemBarsPadding(),
        contentAlignment = Alignment.Center
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 24.dp, vertical = 20.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(64.dp)
                    .background(Primary.copy(alpha = 0.18f), RoundedCornerShape(20.dp))
                    .border(1.dp, Primary.copy(alpha = 0.4f), RoundedCornerShape(20.dp)),
                contentAlignment = Alignment.Center
            ) {
                Icon(Icons.Default.Pets, contentDescription = "PawLife", tint = Primary, modifier = Modifier.size(34.dp))
            }

            Spacer(modifier = Modifier.height(16.dp))

            Text(
                text = if (isSignUp) "Create PawLife Account" else "Welcome Back",
                style = MaterialTheme.typography.headlineMedium,
                fontWeight = FontWeight.Bold,
                color = SlateLight
            )
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = "Your pet's health & walks, synced securely.",
                style = MaterialTheme.typography.bodyMedium,
                color = SlateSubtle
            )

            Spacer(modifier = Modifier.height(24.dp))

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(CardDark, RoundedCornerShape(24.dp))
                    .border(1.dp, Color.White.copy(alpha = 0.08f), RoundedCornerShape(24.dp))
                    .padding(20.dp)
            ) {
                Button(
                    onClick = {
                        viewModel.clearMessage()
                        // Sign out previous Google account so Android displays the account chooser
                        googleSignInClient.signOut().addOnCompleteListener {
                            launcher.launch(googleSignInClient.signInIntent)
                        }
                    },
                    enabled = authState !is AuthState.Loading,
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = Color.Black),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp)
                ) {
                    Text("Continue with Google", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                }

                Spacer(modifier = Modifier.height(18.dp))

                Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                    HorizontalDivider(modifier = Modifier.weight(1f), color = Color.White.copy(alpha = 0.1f))
                    Text("  OR WITH EMAIL  ", color = SlateSubtle, fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                    HorizontalDivider(modifier = Modifier.weight(1f), color = Color.White.copy(alpha = 0.1f))
                }

                Spacer(modifier = Modifier.height(18.dp))

                OutlinedTextField(
                    value = email,
                    onValueChange = {
                        email = it
                        viewModel.clearMessage()
                    },
                    label = { Text("Email Address") },
                    leadingIcon = { Icon(Icons.Default.Email, contentDescription = null, tint = SlateSubtle) },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = Primary,
                        unfocusedBorderColor = Color(0xFF334155),
                        focusedLabelColor = Primary,
                        unfocusedLabelColor = SlateSubtle,
                        focusedTextColor = SlateLight,
                        unfocusedTextColor = SlateLight
                    )
                )

                Spacer(modifier = Modifier.height(12.dp))

                OutlinedTextField(
                    value = password,
                    onValueChange = {
                        password = it
                        viewModel.clearMessage()
                    },
                    label = { Text("Password") },
                    leadingIcon = { Icon(Icons.Default.Lock, contentDescription = null, tint = SlateSubtle) },
                    trailingIcon = {
                        IconButton(onClick = { passwordVisible = !passwordVisible }) {
                            Icon(
                                imageVector = if (passwordVisible) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                                contentDescription = if (passwordVisible) "Hide password" else "Show password",
                                tint = SlateSubtle
                            )
                        }
                    },
                    visualTransformation = if (passwordVisible) VisualTransformation.None else PasswordVisualTransformation(),
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = Primary,
                        unfocusedBorderColor = Color(0xFF334155),
                        focusedLabelColor = Primary,
                        unfocusedLabelColor = SlateSubtle,
                        focusedTextColor = SlateLight,
                        unfocusedTextColor = SlateLight
                    )
                )

                if (!isSignUp) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                        TextButton(
                            onClick = { viewModel.sendPasswordReset(email) },
                            enabled = authState !is AuthState.Loading
                        ) {
                            Text("Forgot Password?", color = Primary, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }
                } else {
                    Spacer(modifier = Modifier.height(16.dp))
                }

                Button(
                    onClick = {
                        if (isSignUp) {
                            viewModel.signUpWithEmail(email, password)
                        } else {
                            viewModel.signInWithEmail(email, password)
                        }
                    },
                    enabled = authState !is AuthState.Loading,
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Primary, contentColor = Color.Black),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp)
                ) {
                    Text(
                        text = if (isSignUp) "Create Account" else "Sign In",
                        fontWeight = FontWeight.Bold,
                        fontSize = 15.sp
                    )
                }

                Spacer(modifier = Modifier.height(14.dp))

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center) {
                    Text(
                        text = if (isSignUp) "Already have an account? " else "Don't have an account? ",
                        color = SlateSubtle,
                        fontSize = 13.sp
                    )
                    Text(
                        text = if (isSignUp) "Sign In" else "Sign Up",
                        color = Primary,
                        fontWeight = FontWeight.Bold,
                        fontSize = 13.sp,
                        modifier = Modifier.clickable {
                            isSignUp = !isSignUp
                            viewModel.clearMessage()
                        }
                    )
                }
            }

            if (authState is AuthState.Loading) {
                Spacer(modifier = Modifier.height(18.dp))
                CircularProgressIndicator(color = Primary)
            } else if (authState is AuthState.Error) {
                Spacer(modifier = Modifier.height(16.dp))
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = Color(0xFFEF4444).copy(alpha = 0.15f),
                    modifier = Modifier
                        .fillMaxWidth()
                        .border(1.dp, Color(0xFFEF4444).copy(alpha = 0.4f), RoundedCornerShape(12.dp))
                ) {
                    Text(
                        text = (authState as AuthState.Error).message,
                        color = Color(0xFFFCA5A5),
                        style = MaterialTheme.typography.bodySmall,
                        modifier = Modifier.padding(12.dp)
                    )
                }
            } else if (authState is AuthState.Info) {
                Spacer(modifier = Modifier.height(16.dp))
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = Primary.copy(alpha = 0.15f),
                    modifier = Modifier
                        .fillMaxWidth()
                        .border(1.dp, Primary.copy(alpha = 0.4f), RoundedCornerShape(12.dp))
                ) {
                    Text(
                        text = (authState as AuthState.Info).message,
                        color = Primary,
                        style = MaterialTheme.typography.bodySmall,
                        modifier = Modifier.padding(12.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            TextButton(
                onClick = { viewModel.continueAsGuest() },
                enabled = authState !is AuthState.Loading
            ) {
                Text(
                    text = "Continue offline as Guest",
                    color = SlateSubtle,
                    fontSize = 13.sp
                )
            }
        }
    }
}
