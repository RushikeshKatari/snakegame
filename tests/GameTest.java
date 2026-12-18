package dev.rushikeshkatari.snake;
import static dev.rushikeshkatari.snake.Game.*;

public class GameTest {
    public static void main(String[] args) {
        Game g = new Game();
        int start = g.body[0];
        g.tick();
        assert g.body[0]==start;
        g.turn(LEFT);
        g.tick();
        assert g.body[0]==start+1;
        g.toggle();
        g.tick();
        assert g.body[0]==start+1 && g.state==PAUSED;
        g.toggle();
        for (int i=0;i<4;i++) g.tick();
        assert g.score()==1 && g.delay()<210;
        for (int i=0;i<g.length;i++) assert g.food!=g.body[i];
        for (int i=0;i<5;i++) g.tick();
        assert g.state==LOST;
        g.toggle();
        assert g.state==RUN && g.score()==0;
        g.body[0]=18; g.body[1]=35; g.body[2]=36; g.body[3]=19;
        g.tick();
        assert g.body[0]==19 && g.state==RUN;
        g.turn(DOWN);
        g.length=5; g.body[4]=37;
        g.tick();
        assert g.state==LOST;
        g.reset();
        g.toggle();
        g.length=N*N-1;
        for(int i=0;i<g.length;i++) g.body[i]=g.length-1-i;
        g.food=N*N-1;
        g.tick();
        assert g.state==WON && g.length==N*N;
        System.out.println("Game tests passed");
    }
}
