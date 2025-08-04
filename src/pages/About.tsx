import { Fragment } from "react";
import {
  Typography,
  Paper,
  Box,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
} from "@mui/material";
import { CheckCircle, Build, Palette, Speed } from "@mui/icons-material";

const About: React.FC = () => {
  const technologies = [
    { name: "React 18", description: "Modern React with concurrent features" },
    { name: "TypeScript", description: "Type-safe JavaScript development" },
    {
      name: "Material-UI v5",
      description: "Google's Material Design components",
    },
    { name: "Vite", description: "Next generation frontend tooling" },
    { name: "React Router", description: "Declarative routing for React" },
    { name: "ESLint", description: "Code quality and consistency" },
  ];

  return (
    <Box>
      <Paper sx={{ p: 4, mb: 4 }}>
        <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
          <Avatar
            sx={{
              width: 80,
              height: 80,
              mr: 3,
              backgroundColor: "primary.main",
              fontSize: "2rem",
            }}
          >
            MUI
          </Avatar>
          <Box>
            <Typography variant="h3" component="h1" gutterBottom>
              About This Project
            </Typography>
            <Typography variant="h6" color="text.secondary">
              A comprehensive React boilerplate with Material-UI
            </Typography>
          </Box>
        </Box>

        <Typography variant="body1" paragraph>
          This is a modern React application boilerplate built with the latest
          technologies and best practices. It provides a solid foundation for
          building scalable and maintainable web applications.
        </Typography>

        <Typography variant="body1" paragraph>
          The project demonstrates the integration of React 18 with TypeScript,
          Material-UI for beautiful user interfaces, and Vite for fast
          development and optimized builds. It includes routing, theming, and a
          component structure that promotes code reusability and
          maintainability.
        </Typography>
      </Paper>

      <Paper sx={{ p: 4, mb: 4 }}>
        <Typography variant="h4" component="h2" gutterBottom>
          Technologies Used
        </Typography>

        <List>
          {technologies.map((tech, index) => (
            <Fragment key={tech.name}>
              <ListItem>
                <ListItemIcon>
                  <CheckCircle color="primary" />
                </ListItemIcon>
                <ListItemText
                  primary={tech.name}
                  secondary={tech.description}
                />
              </ListItem>
              {index < technologies.length - 1 && <Divider />}
            </Fragment>
          ))}
        </List>
      </Paper>

      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" component="h2" gutterBottom>
          Key Features
        </Typography>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mt: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Build color="primary" sx={{ mr: 1 }} />
            <Typography variant="body1">
              Component-based Architecture
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Palette color="primary" sx={{ mr: 1 }} />
            <Typography variant="body1">Customizable Theme System</Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Speed color="primary" sx={{ mr: 1 }} />
            <Typography variant="body1">Fast Development Experience</Typography>
          </Box>
        </Box>

        <Typography variant="body1" sx={{ mt: 3 }}>
          Whether you're building a simple website or a complex web application,
          this boilerplate provides all the essential tools and patterns you
          need to get started quickly and efficiently.
        </Typography>
      </Paper>
    </Box>
  );
};

export default About;
