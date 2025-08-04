import {
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Box,
  Chip,
} from "@mui/material";
import { Code, Speed, Security } from "@mui/icons-material";

const Home: React.FC = () => {
  const features = [
    {
      icon: <Code color="primary" />,
      title: "Modern React",
      description:
        "Built with React 18, TypeScript, and latest best practices for robust development.",
      tags: ["React 18", "TypeScript", "Hooks"],
    },
    {
      icon: <Speed color="primary" />,
      title: "Fast Build",
      description:
        "Powered by Vite for lightning-fast development and optimized production builds.",
      tags: ["Vite", "HMR", "ESBuild"],
    },
    {
      icon: <Security color="primary" />,
      title: "Type Safe",
      description:
        "Full TypeScript support with strict type checking for better code quality.",
      tags: ["TypeScript", "Type Safety", "IntelliSense"],
    },
  ];

  return (
    <Box>
      <Paper
        sx={{
          p: 4,
          mb: 4,
          background: "linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)",
          color: "white",
        }}
      >
        <Typography variant="h2" component="h1" gutterBottom>
          Welcome to MUI React Boilerplate
        </Typography>
        <Typography variant="h5" component="h2" sx={{ mb: 3 }}>
          A modern React application with Material-UI, TypeScript, and Vite
        </Typography>
        <Button
          variant="contained"
          size="large"
          sx={{
            backgroundColor: "white",
            color: "primary.main",
            "&:hover": {
              backgroundColor: "rgba(255, 255, 255, 0.9)",
            },
          }}
        >
          Get Started
        </Button>
      </Paper>

      <Typography variant="h4" component="h2" gutterBottom sx={{ mb: 3 }}>
        Features
      </Typography>

      <Grid container spacing={3}>
        {features.map((feature, index) => (
          <Grid key={index} size={{ xs: 12, md: 4 }}>
            <Card
              sx={{ height: "100%", display: "flex", flexDirection: "column" }}
            >
              <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  {feature.icon}
                  <Typography variant="h6" component="h3" sx={{ ml: 1 }}>
                    {feature.title}
                  </Typography>
                </Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 2 }}
                >
                  {feature.description}
                </Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                  {feature.tags.map((tag) => (
                    <Chip
                      key={tag}
                      label={tag}
                      size="small"
                      variant="outlined"
                    />
                  ))}
                </Box>
              </CardContent>
              <CardActions>
                <Button size="small">Learn More</Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 4, p: 3, backgroundColor: "grey.50", borderRadius: 2 }}>
        <Typography variant="h6" gutterBottom>
          Quick Start
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          This boilerplate includes everything you need to start building a
          modern React application:
        </Typography>
        <Box component="ul" sx={{ pl: 2 }}>
          <Typography component="li" variant="body2">
            React 18 with TypeScript
          </Typography>
          <Typography component="li" variant="body2">
            Material-UI v5 with custom theme
          </Typography>
          <Typography component="li" variant="body2">
            React Router for navigation
          </Typography>
          <Typography component="li" variant="body2">
            Vite for fast development
          </Typography>
          <Typography component="li" variant="body2">
            ESLint for code quality
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default Home;
