
package ma.wisd.translator.security;

import jakarta.security.auth.message.config.AuthConfigFactory;
import jakarta.servlet.ServletContext;
import jakarta.servlet.ServletContextEvent;
import jakarta.servlet.ServletContextListener;
import jakarta.servlet.annotation.WebListener;

@WebListener
public class AuthRegistrationListener
        implements ServletContextListener {

    // Register the authentication module at startup
    @Override
    public void contextInitialized(ServletContextEvent event) {

        ServletContext context = event.getServletContext();

        AuthConfigFactory factory =
                AuthConfigFactory.getFactory();

        String registrationId = factory.registerServerAuthModule(
                new BasicAuthModule(),
                context
        );

        context.log(
                "DarijaAI authentication module registered: "
                        + registrationId
        );
    }

    // Unregister the authentication module at shutdown
    @Override
    public void contextDestroyed(ServletContextEvent event) {

        ServletContext context = event.getServletContext();

        AuthConfigFactory factory =
                AuthConfigFactory.getFactory();

        factory.removeServerAuthModule(context);

        context.log(
                "DarijaAI authentication module unregistered."
        );
    }
}
