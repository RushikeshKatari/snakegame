package dev.rushikeshkatari.snake;

import android.app.Activity;
import android.os.Bundle;
import android.view.*;
import android.graphics.*;
import static dev.rushikeshkatari.snake.Game.*;

public final class MainActivity extends Activity {
    private Board board;

    @Override public void onCreate(Bundle b) {
        super.onCreate(b);
        board = new Board();
        setContentView(board);
    }

    @Override protected void onPause() {
        board.pauseGame();
        super.onPause();
    }

    final class Board extends View implements Runnable {
        static final int DARK=0xff102322, LIME=0xffb9f664, WHITE=0xfff1f7e8, MUTED=0xffa0bcb2;
        final Game game = new Game();
        final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        final Typeface bold = Typeface.create("sans-serif-black",Typeface.NORMAL);
        final Typeface mono = Typeface.MONOSPACE;
        int best = getPreferences(0).getInt("best",0);
        float scale=1, offset, startX, startY;
        boolean swiped;

        Board() {
            super(MainActivity.this);
            setBackgroundColor(DARK);
            setFitsSystemWindows(true);
            setClickable(true);
            setFocusableInTouchMode(true);
            requestFocus();
        }

        void schedule() {
            removeCallbacks(this);
            if (game.state==RUN) postDelayed(this,game.delay());
            invalidate();
        }

        @Override public void run() {
            game.tick();
            if (game.score()>best) {
                best=game.score();
                getPreferences(0).edit().putInt("best",best).apply();
            }
            schedule();
        }

        void pauseGame() {
            if (game.state==RUN) game.toggle();
            schedule();
        }

        @Override public boolean performClick() {
            super.performClick();
            game.toggle();
            schedule();
            return true;
        }

        void steer(int d) {
            boolean starting=game.state==READY;
            game.turn(d);
            if (starting) schedule();
        }

        @Override public boolean onKeyDown(int key, KeyEvent event) {
            switch(key) {
                case KeyEvent.KEYCODE_DPAD_UP: steer(UP); break;
                case KeyEvent.KEYCODE_DPAD_DOWN: steer(DOWN); break;
                case KeyEvent.KEYCODE_DPAD_LEFT: steer(LEFT); break;
                case KeyEvent.KEYCODE_DPAD_RIGHT: steer(RIGHT); break;
                case KeyEvent.KEYCODE_SPACE:
                case KeyEvent.KEYCODE_ENTER: if (event.getRepeatCount()==0) performClick(); break;
                default: return super.onKeyDown(key,event);
            }
            return true;
        }

        @Override public boolean onTouchEvent(MotionEvent e) {
            float dx=e.getX()-startX, dy=e.getY()-startY;
            switch(e.getActionMasked()) {
                case MotionEvent.ACTION_DOWN:
                    startX=e.getX(); startY=e.getY(); swiped=false;
                    break;
                case MotionEvent.ACTION_MOVE:
                case MotionEvent.ACTION_UP:
                    if (!swiped && Math.max(Math.abs(dx),Math.abs(dy))>14*scale) {
                        swiped=true;
                        steer(Math.abs(dx)>Math.abs(dy) ? (dx>0?RIGHT:LEFT) : (dy>0?DOWN:UP));
                    }
                    if (!swiped && e.getActionMasked()==MotionEvent.ACTION_UP) performClick();
                    break;
            }
            return true;
        }

        void box(Canvas c,float x,float y,float w,float h,float r,int color) {
            paint.setColor(color);
            c.drawRoundRect(x,y,x+w,y+h,r,r,paint);
        }

        void label(Canvas c,String s,float x,float y,int size,int color,boolean heavy,Paint.Align align) {
            paint.setColor(color);
            paint.setTextSize(size);
            paint.setTypeface(heavy?bold:mono);
            paint.setTextAlign(align);
            c.drawText(s,x,y,paint);
        }

        @Override protected void onDraw(Canvas c) {
            float w=getWidth()-getPaddingLeft()-getPaddingRight();
            float h=getHeight()-getPaddingTop()-getPaddingBottom();
            scale=Math.min(w/360f,h/540f);
            offset=getPaddingTop()+(h-540*scale)/2;
            c.save();
            c.translate(getPaddingLeft()+(w-360*scale)/2,offset);
            c.scale(scale,scale);
            label(c,"SNAKE",20,64,40,LIME,true,Paint.Align.LEFT);
            label(c,"SCORE",234,38,11,MUTED,false,Paint.Align.CENTER);
            label(c,"BEST",309,38,11,MUTED,false,Paint.Align.CENTER);
            label(c,""+game.score(),234,65,24,WHITE,true,Paint.Align.CENTER);
            label(c,""+best,309,65,24,WHITE,true,Paint.Align.CENTER);
            box(c,19,91,322,322,14,0xff34514a);
            box(c,20,92,320,320,13,0xff0a1919);
            c.save();
            c.translate(27,99);
            for(int i=0;i<N*N;i++) box(c,i%N*18+8,i/N*18+8,2,2,1,0xff2c4540);
            if(game.food>=0) {
                int x=game.food%N*18, y=game.food/N*18;
                box(c,x+1,y+3,16,15,7,0xffff7854);
                box(c,x+9,y,6,4,2,LIME);
            }
            for(int i=game.length-1;i>=0;i--) {
                int x=game.body[i]%N*18, y=game.body[i]/N*18;
                box(c,x+0.5f,y+0.5f,17,17,5,i==0?LIME:0xff79d794);
                if(i==0) {
                    c.save();
                    c.rotate((game.dir-1)*90, x+9,y+9);
                    box(c,x+11,y+3,3,4,1,DARK);
                    box(c,x+11,y+11,3,4,1,DARK);
                    c.restore();
                }
            }
            c.restore();
            if(game.state>=PAUSED) {
                box(c,20,92,320,320,13,0xcc0a1919);
                String title=game.state==PAUSED?"Paused":game.state==WON?"You win!":"Game over";
                label(c,title,180,262,32,WHITE,true,Paint.Align.CENTER);
            }
            String action=game.state==READY?"Play":game.state==RUN?"Pause":game.state==PAUSED?"Resume":"Play again";
            setContentDescription("Snake. Score "+game.score()+". "+action);
            box(c,20,435,320,54,16,LIME);
            label(c,action,180,469,19,DARK,true,Paint.Align.CENTER);
            label(c,"Swipe to steer  /  Tap to "+action.toLowerCase(java.util.Locale.ROOT),180,518,12,MUTED,false,Paint.Align.CENTER);
            c.restore();
        }
    }
}
