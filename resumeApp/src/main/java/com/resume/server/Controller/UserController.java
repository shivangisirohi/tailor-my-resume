package com.resume.server.Controller;

import com.resume.server.Config.PasswordEncoderConfig;
import com.resume.server.Repository.UserRepository;
import com.resume.server.Service.JwtService;
import com.resume.server.Service.SecurityContextService;
import com.resume.server.entity.Users;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


@RequestMapping("/auth/user")
@RestController
public class UserController {

    private final UserRepository userRepository;
    private final PasswordEncoderConfig passwordEncoderConfig;
    private final JwtService jwtService;

    public UserController(UserRepository userRepository, PasswordEncoderConfig passwordEncoderConfig, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoderConfig = passwordEncoderConfig;
        this.jwtService = jwtService;
    }
    @PostMapping("/login")
    // jwt token goes to client (jwtService), and this jwt token will come in the header
    // check if the token is valid
    public ResponseEntity<String> UserLogin(@RequestBody Users user){
       Users savedUser =userRepository.findByEmail(user.getEmail()).orElseThrow(()-> new RuntimeException("user not found"));
        boolean passwordMatch =passwordEncoderConfig.passwordEncoder().matches(user.getPassword(), savedUser.getPassword());
        if(passwordMatch){
            return ResponseEntity.status(HttpStatus.OK).body(jwtService.generateAccessToken(savedUser));
        }
     return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
    }

    @PostMapping("/register")
    public ResponseEntity<Users> registerUser(@RequestBody Users user) {
        if(userRepository.findByEmail(user.getEmail()).isPresent()){
            throw new IllegalStateException("User already exist!");
        }
        String password = passwordEncoderConfig.passwordEncoder().encode(user.getPassword());
        user.setPassword(password);
        Users savedUser = userRepository.save(user);
        return ResponseEntity.status(HttpStatus.OK).body(savedUser);

    }
    /** A signed-in user may read only their own account; any other id looks like it does not exist. */
    @GetMapping("/{id}")
    public ResponseEntity<Users> getUserById(@PathVariable Integer id){
        Integer currentUserId = SecurityContextService.getUserid();
        if (currentUserId == null || !currentUserId.equals(id)) {
            return ResponseEntity.notFound().build();
        }
        return userRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

}
